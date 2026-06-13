// Typed application errors carrying an HTTP status for the API layer.
export class AppError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
        this.name = 'AppError';
    }
}

export const notFound = (what: string): AppError => new AppError(404, `${what} not found`);
export const badRequest = (msg: string): AppError => new AppError(400, msg);
export const forbidden = (msg: string): AppError => new AppError(403, msg);
export const conflict = (msg: string): AppError => new AppError(409, msg);
