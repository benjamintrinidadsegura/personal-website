import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { minimizeEvent, pageProperties } from "../lib/posthog/contract";

// Exercise the pinned SDK's real reserved-property guard, not a mocked capture method.
// Full initialization/capture and loopback transport are also exercised by the browser fixture.
const require = createRequire(import.meta.url);
const { PostHog } = require("posthog-js/lib/src/posthog-core.js");
test("installed SDK accepts the minimized event only when its public ingestion token survives", () => {
  const sdk = new PostHog();
  const id = randomUUID();
  const input = { event: "$pageview", uuid: id, timestamp: new Date(), properties: {
    ...pageProperties({ href: "/community", id: "community:overview", event: "community_view" }, { reach: true, insights: true }, "DE"),
    bts_event_id: id, token: "phc_localfixture", $session_id: "private-session", $referrer: "https://private.invalid/", answers: "private answers",
  } };
  sdk.config.before_send = (event: typeof input) => minimizeEvent(event, () => true);
  const accepted = sdk._runBeforeSend(input);
  assert.ok(accepted);
  assert.equal(accepted.properties.token, "phc_localfixture");
  assert.equal(accepted.properties.distinct_id, id);
  for (const key of ["$session_id", "$referrer", "answers", "bts_event_id"]) assert.equal(key in accepted.properties, false);
  sdk.config.before_send = (event: typeof input) => {
    const output = minimizeEvent(event, () => true)!;
    delete output.properties.token;
    return output;
  };
  assert.equal(sdk._runBeforeSend(input), null, "real SDK rejects the pre-fix payload");
  sdk.config.before_send = (event: typeof input) => minimizeEvent(event, () => false);
  assert.equal(sdk._runBeforeSend(input), null, "withdrawal still rejects capture");
});
