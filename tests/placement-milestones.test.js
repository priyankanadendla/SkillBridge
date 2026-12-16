const { test } = require("node:test");
const assert = require("node:assert/strict");
const { summarizeMilestones, canAdvanceMilestone, addMilestone } = require("../src/services/placementMilestones");
test("calculates progress and next milestone", () => { const result=summarizeMilestones(["profile-complete","resume-ready"]); assert.equal(result.progress,33); assert.equal(result.next,"skills-reviewed"); });
test("requires sequential milestone advancement", () => { assert.equal(canAdvanceMilestone("profile-complete","resume-ready"),true); assert.equal(canAdvanceMilestone("profile-complete","offer-received"),false); });
test("marks all milestones complete", () => assert.equal(summarizeMilestones(["profile-complete","resume-ready","skills-reviewed","applications-started","interview-ready","offer-received"]).isComplete,true));
test("rejects out-of-order milestone completion", () => assert.throws(()=>addMilestone([],"offer-received"),/in order/));
test("advances a valid next milestone", () => assert.deepEqual(addMilestone(["profile-complete"],"resume-ready"),["profile-complete","resume-ready"]));
