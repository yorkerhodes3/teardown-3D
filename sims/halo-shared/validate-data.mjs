import {device} from './device-data.mjs';
import {validateDevice} from './validate.mjs';

validateDevice(device);
console.log(`Validated ${device.id}: ${device.parts.length} parts, ${device.stages.length} stages, ${device.sources.length} sources`);
