import { getAppAndMetadata } from '@/apps/App/AppWrapper';
import BasePush, { ReadmeMd } from '@/apps/Push/Push';
const { metadata, App: Push } = getAppAndMetadata('/push', {
  app: BasePush,
  readme: ReadmeMd,
});
export default Push;
export { metadata };
