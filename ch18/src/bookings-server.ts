import {
  McpServer,
  type McpServerFactory,
} from '@modelcontextprotocol/server';
import { expose } from './expose.ts';
import { deskTools } from './tools/index.ts';

// Called once per HTTP request. The customer comes from the verified
// token (`authInfo`), so the model can never choose whose data it sees.
export const bookingsServer: McpServerFactory = (ctx) => {
  const customerId = String(ctx.authInfo?.extra?.customerId);
  const tools = deskTools({ customerId });
  const server = new McpServer(
    { name: 'pickle-pulley-bookings', version: '1.0.0' },
    { instructions: 'Bookings, account and stock for one customer.' },
  );
  const read = { scope: 'bookings:read', readOnly: true };
  expose(server, 'lookupBooking', tools.lookupBooking, read);
  expose(server, 'getCustomer', tools.getCustomer, read);
  expose(server, 'checkAvailability', tools.checkAvailability, read);
  expose(server, 'placeHold', tools.placeHold, {
    scope: 'holds:write',
    readOnly: false,
  });
  return server;
};
