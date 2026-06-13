// ─────────────────────────────────────────────────────────────────────────────
// HTTP API — Node built-in `http`, zero dependencies.
//
// A thin transport over MindSwarmService. Swap for Express + the real auth /
// RLS stack later; the service layer (and all rules) stay unchanged. Errors
// thrown as AppError carry their HTTP status; anything else is a 500.
// ─────────────────────────────────────────────────────────────────────────────

import http from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { MindSwarmService } from '../app/MindSwarmService.ts';
import { AppError } from '../app/errors.ts';

type Handler = (ctx: { params: Record<string, string>; body: any; query: URLSearchParams; service: MindSwarmService }) => Promise<unknown>;
interface Route {
    method: string;
    pattern: RegExp;
    keys: string[];
    handler: Handler;
}

function route(method: string, path: string, handler: Handler): Route {
    const keys: string[] = [];
    const pattern = new RegExp(
        '^' +
            path.replace(/:[^/]+/g, (m) => {
                keys.push(m.slice(1));
                return '([^/]+)';
            }) +
            '/?$'
    );
    return { method, pattern, keys, handler };
}

function buildRoutes(): Route[] {
    return [
        route('GET', '/health', async () => ({ ok: true, service: 'mind-swarm-id', time: new Date().toISOString() })),

        // Members
        route('POST', '/users', async ({ body, service }) => service.createUser(body)),
        route('PUT', '/members/:userId/profile', async ({ params, body, service }) => service.upsertProfile({ ...body, userId: params.userId })),
        route('POST', '/members/:userId/verify', async ({ params, body, service }) => service.verifyMember(params.userId, body.verifierId, body.credential)),
        route('POST', '/members/:userId/nda', async ({ params, service }) => service.acceptNda(params.userId)),
        route('POST', '/members/:userId/conflict', async ({ params, body, service }) => service.discloseConflict(params.userId, body.note)),
        route('POST', '/members/:userId/online', async ({ params, body, service }) => service.setOnline(params.userId, !!body.online)),
        route('GET', '/members/:userId/notifications', async ({ params, service }) => service.listNotifications(params.userId)),

        // Cases
        route('POST', '/cases', async ({ body, service }) => service.createCase(body)),
        route('POST', '/cases/:id/submit', async ({ params, service }) => service.submitCase(params.id)),
        route('GET', '/cases/:id', async ({ params, service }) => service.getCaseBundle(params.id)),
        route('GET', '/cases/:id/audit', async ({ params, service }) => service.auditTrail(params.id)),
        route('GET', '/cases/:id/redacted', async ({ params, query, service }) => service.getRedactedCaseForColleague(params.id, query.get('colleagueId') ?? '')),

        // Contributions
        route('POST', '/cases/:id/contributions', async ({ params, body, service }) => service.addContribution(params.id, body.colleagueId, body)),
        route('POST', '/contributions/:id/endorse', async ({ params, body, service }) => service.endorseContribution(params.id, body.colleagueId)),
        route('POST', '/contributions/:id/correction', async ({ params, body, service }) => service.appendCorrectionNote(params.id, body.authorId, body.text)),

        // Synthesis & lifecycle
        route('POST', '/cases/:id/synthesize', async ({ params, body, service }) => service.synthesize(params.id, body?.triggeredBy ?? 'initial')),
        route('POST', '/cases/:id/resynthesize', async ({ params, body, service }) => service.requestResynthesis(params.id, body?.triggeredBy ?? 'owner_clarification')),
        route('POST', '/cases/:id/expand', async ({ params, body, service }) => service.expandSwarm(params.id, body.subspecialty)),
        route('POST', '/cases/:id/validate', async ({ params, body, service }) => service.validateSynthesis(params.id, body.validatorId)),
        route('POST', '/cases/:id/accept', async ({ params, body, service }) => service.acceptForUse(params.id, body.ownerId)),
        route('GET', '/cases/:id/outcome-options', async ({ params, query, service }) => service.outcomeOptions(params.id, (query.get('outcome') as any) ?? 'resolved')),
        route('POST', '/cases/:id/outcome', async ({ params, body, service }) => service.fileOutcome(params.id, body.ownerId, body)),
        route('POST', '/cases/:id/proven-wrong', async ({ params, body, service }) => service.fileProvenWrong(params.id, body.byUserId, body.explanation, body.downweightedColleagueIds ?? [])),

        // Knowledge base
        route('GET', '/kb/sources', async ({ service }) => service.listKBSources()),
        route('POST', '/kb/sources', async ({ body, service }) => service.addKBSource(body)),
        route('POST', '/kb/sources/:id/status', async ({ params, body, service }) => service.setKBReviewStatus(params.id, body.status, body.curatorId)),
        route('GET', '/kb/analytics', async ({ service }) => service.kbAnalytics())
    ];
}

function readBody(req: IncomingMessage): Promise<any> {
    return new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (c) => {
            data += c;
            if (data.length > 5_000_000) reject(new AppError(413, 'Payload too large'));
        });
        req.on('end', () => {
            if (!data) return resolve({});
            try {
                resolve(JSON.parse(data));
            } catch {
                reject(new AppError(400, 'Invalid JSON body'));
            }
        });
        req.on('error', reject);
    });
}

function send(res: ServerResponse, status: number, payload: unknown): void {
    const json = JSON.stringify(payload, null, 2);
    res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS' });
    res.end(json);
}

export function createServer(service: MindSwarmService): http.Server {
    const routes = buildRoutes();
    return http.createServer(async (req, res) => {
        try {
            if (req.method === 'OPTIONS') return send(res, 204, {});
            const url = new URL(req.url ?? '/', 'http://localhost');
            const match = routes.find((r) => r.method === req.method && r.pattern.test(url.pathname));
            if (!match) return send(res, 404, { error: `No route for ${req.method} ${url.pathname}` });

            const m = match.pattern.exec(url.pathname)!;
            const params: Record<string, string> = {};
            match.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
            const body = req.method === 'GET' || req.method === 'DELETE' ? {} : await readBody(req);

            const result = await match.handler({ params, body, query: url.searchParams, service });
            send(res, 200, result ?? {});
        } catch (err) {
            if (err instanceof AppError) return send(res, err.status, { error: err.message });
            const message = err instanceof Error ? err.message : 'Internal error';
            send(res, 500, { error: message });
        }
    });
}
