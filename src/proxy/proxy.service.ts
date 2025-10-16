import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProxyService {

    constructor(
        private readonly http: HttpService
    ){}

    private routes = {
        api: process.env.INSCRIPCION_SERVICE,
        api2: process.env.PLANESTUDIO_SERVICE,
        api3: process.env.HORARIO_SERVICE,
    };

    async forwardRequest(
        serviceKey: string,
        method: string,
        path: string | string[],
        body: any,
        headers: any
    ){
        const baseUrl = this.routes[serviceKey];

        if (!baseUrl) {
            throw new HttpException(`Servicio no encontrado: ${serviceKey}`, 404);
        }

        const cleanHeaders = this.cleanHeaders(headers);
        
        const pathString = Array.isArray(path) ? path.join('/') : path;
        const url = `${baseUrl}/${pathString}`;
        
        try {
            const response = await firstValueFrom(
                this.http.request({
                    url,
                    method,
                    data: body,
                    headers: cleanHeaders,
                }),
            );
            return {
                data: response.data,
                status: response.status,
            };
        } catch (error: any) {
            const message = error?.response?.data || error.message;
            throw new HttpException(message, error.response?.status || 500);
        }
    }

    private cleanHeaders(headers: any): any {
        const cleaned = { ...headers };
        delete cleaned['host'];
        delete cleaned['connection'];
        delete cleaned['content-length'];
        delete cleaned['origin'];
        delete cleaned['referer'];
        
        return cleaned;
    }
}