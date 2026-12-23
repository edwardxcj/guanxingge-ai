import {reader} from '../../server/reader.mjs'
export default async function handler(request) {return reader(request)}
export const config={rateLimit:{windowLimit:16,windowSize:60,aggregateBy:['ip','domain'],action:'rate_limit'}}
