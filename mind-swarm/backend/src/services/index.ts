// AI-services factory. Selecting real implementations (Claude + pgvector) later
// is a one-line change here, gated by config — nothing above this seam changes.

import type { AIServices } from './interfaces.ts';
import { StubConfidenceService } from './confidence.ts';
import { StubDeidentificationService } from './deidentification.ts';
import { StubIDLensService } from './idLenses.ts';
import { StubRetrievalService } from './retrieval.ts';
import { StubRoutingService } from './routing.ts';
import { StubStandardizedOutcomeService } from './outcome.ts';
import { StubSynthesisService } from './synthesis.ts';

export function createStubAIServices(): AIServices {
    const confidence = new StubConfidenceService();
    const lenses = new StubIDLensService();
    return {
        deid: new StubDeidentificationService(),
        routing: new StubRoutingService(),
        retrieval: new StubRetrievalService(),
        synthesis: new StubSynthesisService(confidence, lenses),
        confidence,
        outcome: new StubStandardizedOutcomeService(),
        lenses
    };
}
