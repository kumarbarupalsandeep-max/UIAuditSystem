import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicAddress } from './security.js';

test('public IPv4 addresses are accepted',()=>{assert.equal(isPublicAddress('8.8.8.8'),true);assert.equal(isPublicAddress('1.1.1.1'),true);});
test('private and loopback IPv4 addresses are blocked',()=>{for(const ip of ['127.0.0.1','10.0.0.2','172.16.0.1','192.168.1.1','169.254.1.1'])assert.equal(isPublicAddress(ip),false,ip);});
test('reserved IPv4 documentation ranges are blocked',()=>{for(const ip of ['192.0.2.1','198.51.100.2','203.0.113.4','198.18.0.1'])assert.equal(isPublicAddress(ip),false,ip);});
test('IPv6 loopback and unique-local addresses are blocked',()=>{for(const ip of ['::1','fc00::1','fd12::1','fe80::1'])assert.equal(isPublicAddress(ip),false,ip);});
test('IPv4-mapped private IPv6 addresses are blocked',()=>{assert.equal(isPublicAddress('::ffff:127.0.0.1'),false);});
