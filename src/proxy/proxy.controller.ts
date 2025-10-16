import { All, Controller, Param, Req, Res } from '@nestjs/common';
import { ProxyService } from './proxy.service';
import { Request, Response } from 'express';

@Controller('proxy')
export class ProxyController {
    constructor(
        private readonly proxyService: ProxyService
    ){}

    @All(':serviceKey/*path')
    async proxy(
        @Param('serviceKey') serviceKey: string,
        @Param('path') path: string | string[],
        @Req() req: Request,
        @Res() res: Response
    ){
        const method = req.method;
        const body = req.body;
        const headers = req.headers;

        try {
            const {status, data} = await this.proxyService.forwardRequest(
                serviceKey,
                method,
                path,
                body,
                headers,
            );
            res.status(status).json(data);
        } catch (error: any) {
            const status = error.getStatus ? error.getStatus() : 500;
            res.status(status).json({
                error: true,
                message: error.message || 'Error interno en el gateway',
            });
        }
    }
}