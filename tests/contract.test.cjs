const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { Mapricot } = require('../dist/nodes/Mapricot/Mapricot.node.js');
const { MapricotApi } = require('../dist/credentials/MapricotApi.credentials.js');
const node = new Mapricot().description;
const credential = new MapricotApi();
const prop = (name) => node.properties.find(p => p.name === name);
const operations = prop('operation').options;
for (const [name, expected] of [['search','/geocoding/v1/search'],['reverse','/geocoding/v1/reverse'],['autocomplete','/geocoding/v1/autocomplete']]) {
  test(name + ' operation routing', () => {
    assert.deepEqual(operations.find(o => o.value === name).routing.request, {method:'GET', url:expected});
  });
}
test('credentials use a private field and bearer header with a free account check', () => {
  assert.equal(credential.properties[0].typeOptions.password,true);
  assert.equal(credential.authenticate.properties.headers.Authorization,'=Bearer {{$credentials.apiKey}}');
  assert.equal(credential.test.request.url,'/account');
  assert.equal(node.requestDefaults.baseURL,'https://api.mapricot.com');
});
test('operation-specific fields and API range', () => {
  assert.deepEqual(prop('query').displayOptions.show.operation,['search','autocomplete']);
  assert.deepEqual(prop('latitude').displayOptions.show.operation,['reverse']);
  assert.deepEqual(prop('longitude').displayOptions.show.operation,['reverse']);
  for (const [key, api] of [['query','q'],['latitude','lat'],['longitude','lon'],['maxResults','limit']]) {
    assert.equal(prop(key).routing.request.qs[api],'={{$value}}');
  }
  assert.deepEqual(prop('maxResults').typeOptions,{minValue:1,maxValue:20});
});
test('country and focus limited to forward operations; language available to all', () => {
  const options = prop('options').options;
  for (const k of ['country','focus']) {
    const p=options.find(x=>x.name===k);
    assert.deepEqual(p.displayOptions.show['/operation'],['search','autocomplete']);
    assert.equal(p.routing.request.qs[k],'={{$value}}');
  }
  assert.equal(options.find(x=>x.name==='lang').routing.request.qs.lang,'={{$value}}');
});
test('no response rewriting: attribution and unmatched results preserved by declarative routing', () => {
  assert.ok(operations.every(o=>!o.routing.output && !o.routing.send));
  assert.equal(node.requestDefaults.headers.Accept,'application/json');
});
test('example workflow maps one input item, no embedded secret', () => {
  const wf=JSON.parse(readFileSync('examples/geocode-addresses.json','utf8'));
  const m=wf.nodes.find(n=>n.type==='n8n-nodes-mapricot.mapricot');
  assert.equal(m.parameters.query,'={{ $json.address }}');
  assert.equal(m.credentials,undefined);
  assert.equal(wf.active,false);
});
test('package has no runtime dependencies and declares public repository', () => {
  const pkg=require('../package.json');
  assert.equal(pkg.dependencies,undefined);
  assert.equal(pkg.n8n.strict,true);
  assert.equal(pkg.repository.url,'https://github.com/mapricothq/n8n-nodes-mapricot.git');
});
