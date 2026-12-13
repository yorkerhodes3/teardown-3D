import {device} from './device-data.mjs';
import {validateDevice} from './validate.mjs';

const asOf = new Date().toISOString().slice(0, 10);
validateDevice(device, {asOf});
console.log(`Validated ${device.id} as of ${asOf} UTC: ${device.parts.length} parts, ${device.stages.length} stages, ${device.sources.length} sources`);
