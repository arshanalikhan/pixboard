import { test } from "node:test";
import assert from "node:assert/strict";
import { htmlToText, isPrivateAddress, safeFetch } from "../src/fetch.mjs";

test("private, loopback and link-local addresses are refused", async () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "::1", "fe80::1", "fd00::1", "::ffff:127.0.0.1"]) assert.ok(isPrivateAddress(ip), ip);
  for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700::1111"]) assert.ok(!isPrivateAddress(ip), ip);
  await assert.rejects(safeFetch("http://localhost:8080/"), /local address/);
  await assert.rejects(safeFetch("http://169.254.169.254/latest/meta-data"), /private or local/);
  await assert.rejects(safeFetch("file:///etc/passwd"), /Only http and https/);
});

test("htmlToText keeps headings, lists and code, drops scripts", () => {
  const t = htmlToText("<html><head><title>x</title></head><body><script>evil()</script><h2>Install &amp; run</h2><ul><li>one</li><li>two</li></ul><pre><code>npm i\nnpm test</code></pre></body></html>");
  assert.match(t, /## Install & run/);
  assert.match(t, /- one\n- two/);
  assert.match(t, /```\nnpm i\nnpm test\n```/);
  assert.doesNotMatch(t, /evil/);
});
