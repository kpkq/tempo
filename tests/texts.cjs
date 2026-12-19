const {test} = require("node:test");
const assert = require("node:assert/strict");
const {lessons, comparisons, tenseTexts:stories} = require("../tools/banks.cjs").load({});
global.window = {comparisons,optionOrder:options=>options.reverse()};
require("../src/grammar/texts.js");
const {grade,pick,choices} = window.textPractice;

test("each story gap has a visible clue, valid rule and unambiguous options", () => {
  assert.equal(new Set(stories.map(s=>s.id)).size,stories.length);
  for (const story of stories) {
    assert.equal(story.text.split("___").length,story.gaps.length+1);
    assert.ok(story.gaps.length>=5 && story.gaps.length<=8);
    const skills = new Set(story.gaps.map(q=>q.skill));
    if (story.pair) assert.deepEqual(skills,new Set(story.pair));
    else assert.ok(skills.size>=3);
    for (const q of story.gaps) {
      assert.ok(story.text.includes(q.clue),story.id+" · "+q.clue);
      assert.ok(lessons.find(l=>l.name===q.skill).rules[q.rule]);
      assert.ok(q.why && q.verb && q.formError.why);
      const options = choices(q);
      assert.equal(options.length,4);
      assert.equal(new Set(options.map(v=>v.trim().toLowerCase())).size,4);
      assert.deepEqual(options.filter(v=>grade(q,v).correct),[q.form]);
      assert.equal(new Set(Object.values(q.options)).size,2);
      if (story.pair) assert.ok(Object.values(q.options).includes(story.pair.find(t=>t!==q.skill)));
      assert.deepEqual(grade(q," "+q.formError.form.toUpperCase()+" "),{correct:false,formError:q.formError.why});
      assert.equal(grade(q,"  "+q.form.toUpperCase()+" ").correct,true);
      for (const form of q.accept || []) assert.ok(grade(q,form).correct);
      for (const [option,skill] of Object.entries(q.options)) {
        assert.ok(lessons.some(l=>l.name===skill) && skill!==q.skill);
        assert.deepEqual(grade(q,option),{correct:false,chosen:skill});
      }
      assert.equal(grade(q,"typo").chosen,undefined);
    }
  }
});

test("story selection exhausts each focus before recycling the oldest text", () => {
  for (const [focus,pair] of [["common",0],["mixed",0],...comparisons.map((_,i)=>["pair",i])]) {
    const pool = stories.filter(s=>focus==="mixed" ? !s.pair : s.pair &&
      (focus==="common" || s.pair.join("/")===comparisons[pair].a+"/"+comparisons[pair].b));
    assert.ok(pool.length>=2);
    const history = [];
    for (const _ of pool) {
      const s = pick(stories,{focus,pair},history);
      assert.ok(pool.includes(s) && !history.some(a=>a.storyId===s.id));
      history.push({modeId:"texts",storyId:s.id,at:history.length+1});
    }
    assert.equal(pick(stories,{focus,pair},history).id,history[0].storyId);
  }
});
