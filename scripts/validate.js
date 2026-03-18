#!/usr/bin/env node
/**
 * validate.js
 * Validates all skill metadata.json files against the skill schema.
 * Run: npm run validate
 */

const fs = require('fs');
const path = require('path');

// We use dynamic import for ESM modules
async function main() {
  const { glob } = await import('glob');
  const Ajv = (await import('ajv')).default;
  const addFormats = (await import('ajv-formats')).default;

  const ajv = new Ajv({ allErrors: true });
  addFormats(ajv);

  const schemaPath = path.join(__dirname, '../schemas/skill.schema.json');
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  const validate = ajv.compile(schema);

  const metadataFiles = await glob('skills/*/metadata.json', {
    cwd: path.join(__dirname, '..'),
    absolute: true,
  });

  let errors = 0;
  let warnings = 0;
  const results = [];

  for (const file of metadataFiles) {
    const skillDir = path.dirname(file);
    const skillName = path.basename(skillDir);
    const result = { skill: skillName, errors: [], warnings: [] };

    // 1. Validate metadata.json against schema
    const metadata = JSON.parse(fs.readFileSync(file, 'utf8'));
    const valid = validate(metadata);

    if (!valid) {
      validate.errors.forEach((err) => {
        result.errors.push(`metadata.json${err.instancePath}: ${err.message}`);
        errors++;
      });
    }

    // 2. Check SKILL.md exists
    const skillMd = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillMd)) {
      result.errors.push('SKILL.md is missing');
      errors++;
    } else {
      // 3. Check SKILL.md has frontmatter
      const content = fs.readFileSync(skillMd, 'utf8');
      if (!content.startsWith('---')) {
        result.warnings.push('SKILL.md missing YAML frontmatter (should start with ---)');
        warnings++;
      }

      // 4. Check SKILL.md line count
      const lines = content.split('\n').length;
      if (lines > 250) {
        result.warnings.push(`SKILL.md is ${lines} lines — consider moving content to references/ (target: <200 lines)`);
        warnings++;
      }
    }

    // 5. Check commands/ folder exists
    const commandsDir = path.join(skillDir, 'commands');
    if (!fs.existsSync(commandsDir)) {
      result.warnings.push('No commands/ folder found — skills should have at least one command');
      warnings++;
    } else {
      // 6. Check each declared command has a file
      if (metadata.commands) {
        for (const cmd of metadata.commands) {
          const cmdFile = path.join(commandsDir, `${cmd}.md`);
          if (!fs.existsSync(cmdFile)) {
            result.warnings.push(`Command '${cmd}' declared in metadata but commands/${cmd}.md not found`);
            warnings++;
          }
        }
      }
    }

    // 7. Check skill name matches folder name
    if (metadata.name && metadata.name !== skillName) {
      result.errors.push(`metadata.json 'name' (${metadata.name}) must match folder name (${skillName})`);
      errors++;
    }

    results.push(result);
  }

  // Print results
  console.log('\n📋 Skill Validation Report');
  console.log('='.repeat(50));

  for (const result of results) {
    const hasErrors = result.errors.length > 0;
    const hasWarnings = result.warnings.length > 0;
    const icon = hasErrors ? '❌' : hasWarnings ? '⚠️ ' : '✅';
    console.log(`\n${icon} ${result.skill}`);

    result.errors.forEach((e) => console.log(`   ERROR: ${e}`));
    result.warnings.forEach((w) => console.log(`   WARN:  ${w}`));
  }

  console.log('\n' + '='.repeat(50));
  console.log(`Skills checked: ${metadataFiles.length}`);
  console.log(`Errors:   ${errors}`);
  console.log(`Warnings: ${warnings}`);

  if (errors > 0) {
    console.log('\n❌ Validation FAILED — fix errors before opening a PR\n');
    process.exit(1);
  } else {
    console.log('\n✅ Validation PASSED\n');
  }
}

main().catch((err) => {
  console.error('Validation script error:', err);
  process.exit(1);
});
