// Named service-binding entrypoint only. There is no public HTTP handler here.
// The quote Worker cannot read board records, memberships or any other portal data.
import {WorkerEntrypoint} from 'cloudflare:workers';
import {ingest} from './enquiries.mjs';
export class QuoteIntake extends WorkerEntrypoint {
  async record(item) {return ingest(this.env.DB,item);}
}
