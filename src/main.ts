import { setup } from './setup';

async function bootstrap() {
  const app = await setup();
  await app.listen(process.env.PORT ?? 3085);
}

bootstrap().catch(console.log);
