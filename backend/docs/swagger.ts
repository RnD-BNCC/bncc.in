import { Express } from 'express'
import swaggerUi from 'swagger-ui-express'
import { openApiSpec } from './openapi'

const swaggerCustomCss = `
  .swagger-ui .topbar {
    background-color: #0054A5;
  }
  .swagger-ui .topbar .download-url-wrapper {
    display: none;
  }
  .swagger-ui .responses-table tr.response .response-col_status {
    font-weight: 700;
  }
  /* 2xx Family: Green */
  .swagger-ui tr.response[data-code^="2"] .response-col_status {
    color: #166534;
    background-color: #dcfce7;
    border: 1px solid #86efac;
    border-radius: 6px;
    padding: 4px 10px;
    display: inline-block;
    margin-top: 8px;
  }
  .swagger-ui tr.response[data-code^="2"] {
    border-left: 4px solid #16a34a;
  }
  /* 3xx Family: Yellow */
  .swagger-ui tr.response[data-code^="3"] .response-col_status {
    color: #854d0e;
    background-color: #fef9c3;
    border: 1px solid #fde047;
    border-radius: 6px;
    padding: 4px 10px;
    display: inline-block;
    margin-top: 8px;
  }
  .swagger-ui tr.response[data-code^="3"] {
    border-left: 4px solid #eab308;
  }
  /* 4xx and 5xx Family: Red */
  .swagger-ui tr.response[data-code^="4"] .response-col_status,
  .swagger-ui tr.response[data-code^="5"] .response-col_status {
    color: #991b1b;
    background-color: #fee2e2;
    border: 1px solid #fca5a5;
    border-radius: 6px;
    padding: 4px 10px;
    display: inline-block;
    margin-top: 8px;
  }
  .swagger-ui tr.response[data-code^="4"],
  .swagger-ui tr.response[data-code^="5"] {
    border-left: 4px solid #dc2626;
  }
`

export const setupSwaggerDocs = (app: Express): void => {
    if (process.env.NODE_ENV === 'production') {
        return
    }

    app.get('/api-docs.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.status(200).json(openApiSpec)
    })

    app.use(
        '/api-docs',
        swaggerUi.serve,
        swaggerUi.setup(openApiSpec, {
            explorer: false,
            customSiteTitle: 'BNCC.in API Docs (Dev Only)',
            customCss: swaggerCustomCss,
            swaggerOptions: {
                docExpansion: 'list',
                filter: true,
                displayRequestDuration: true,
                persistAuthorization: true,
            },
        })
    )
}
