#!/usr/bin/env node
/**
 * validate-skills.js
 * CI test suite for skill quality.
 * Run: npm test
 */

const fs = require('fs');
const path = require('path');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${name}`);
    console.log(`     ${err.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const { glob } = await import('glob');

  const rootDir = path.join(__dirname, '..');
  const metadataFiles = await glob('skills/*/metadata.json', {
    cwd: rootDir,
    absolute: true,
  });

  console.log('\n🧪 Running skill tests...\n');

  for (const file of metadataFiles) {
    const skillDir = path.dirname(file);
    const skillName = path.basename(skillDir);
    const metadata = JSON.parse(fs.readFileSync(file, 'utf8'));

    console.log(`📦 Testing: ${skillName}`);

    test('has required metadata fields', () => {
      const required = ['name', 'version', 'description', 'author', 'day', 'tags', 'commands'];
      for (const field of required) {
        assert(metadata[field] !== undefined, `Missing field: ${field}`);
      }
    });

    test('version is valid semver', () => {
      assert(
        /^\d+\.\d+\.\d+$/.test(metadata.version),
        `Invalid version: ${metadata.version}`
      );
    });

    test('day is between 1 and 5', () => {
      assert(
        metadata.day >= 1 && metadata.day <= 5,
        `Day must be 1-5, got: ${metadata.day}`
      );
    });

    test('has at least one command', () => {
      assert(
        metadata.commands && metadata.commands.length > 0,
        'No commands defined'
      );
    });

    test('SKILL.md exists', () => {
      const skillMd = path.join(skillDir, 'SKILL.md');
      assert(fs.existsSync(skillMd), 'SKILL.md not found');
    });

    test('SKILL.md has YAML frontmatter', () => {
      const skillMd = path.join(skillDir, 'SKILL.md');
      if (fs.existsSync(skillMd)) {
        const content = fs.readFileSync(skillMd, 'utf8');
        assert(content.startsWith('---'), 'SKILL.md must start with --- (YAML frontmatter)');
      }
    });

    test('all declared commands have .md files', () => {
      const commandsDir = path.join(skillDir, 'commands');
      for (const cmd of metadata.commands) {
        const cmdFile = path.join(commandsDir, `${cmd}.md`);
        assert(fs.existsSync(cmdFile), `commands/${cmd}.md not found`);
      }
    });

    test('skill name matches folder name', () => {
      assert(
        metadata.name === skillName,
        `Name mismatch: metadata says '${metadata.name}', folder is '${skillName}'`
      );
    });

    test('tags are all lowercase kebab-case', () => {
      for (const tag of metadata.tags) {
        assert(
          /^[a-z0-9-]+$/.test(tag),
          `Tag '${tag}' must be lowercase kebab-case`
        );
      }
    });

    console.log('');
  }

  console.log('='.repeat(50));
  console.log(`Tests: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);

  if (failed > 0) {
    console.log('\n❌ Tests FAILED\n');
    process.exit(1);
  } else {
    console.log('\n✅ All tests PASSED\n');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
