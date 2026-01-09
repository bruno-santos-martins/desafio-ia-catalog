"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const logger_1 = require("../logger");
const AppError_1 = require("./AppError");
const errorHandler = (err, _req, res, _next) => {
    if (err instanceof AppError_1.AppError) {
        logger_1.logger.warn({ err }, "AppError");
        return res.status(err.status).json({
            error: {
                code: err.code,
                message: err.message,
                details: err.details ?? null
            }
        });
    }
    logger_1.logger.error({ err }, "Unhandled error");
    return res.status(500).json({
        error: { code: "INTERNAL_ERROR", message: "Unexpected error" }
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map