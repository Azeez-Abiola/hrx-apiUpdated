import serverlessExpress from '@codegenie/serverless-express';

import { Callback, Context, Handler } from 'aws-lambda';
import { setup } from './setup';

type LambdaHandler = (event: any, context: Context, callback: Callback) => Promise<Handler>;

let server: LambdaHandler | null = null;

const bootstrap = async (): Promise<LambdaHandler> => {
  const app = await setup();
  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();
  return serverlessExpress({ app: expressApp }) as LambdaHandler;
};

const handler: LambdaHandler = async function (event, context, callback) {
  server = server ?? (await bootstrap());
  return server(event, context, callback) as unknown as LambdaHandler;
};

export default handler;
