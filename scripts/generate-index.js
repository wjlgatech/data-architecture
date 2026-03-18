#!/usr/bin/env node
/**
 * generate-index.js
 * Scans all skill metadata.json files and generates skills/index.json
 * Run: npm run generate-index
 */

const fs = require('fs');
const path = require('path');

async function main() {
  const { glob } = await import('glob');

  const metadataFiles = await glob('skills/*/metadata.json', {
    cwd: path.join(__dirname, '..'),
    absolute: true,
  });

  const skills = [];

  for (const file of metadataFiles) {
    const metadata = JSON.parse(fs.readFileSync(file, 'utf8'));
    const skillDir = path.dirname(file);
    const skillPath = path.relative(path.join(__dirname, '..'), skillDir);

    skills.push({
      ...metadata,
      path: skillPath,
      skill_md: `${skillPath}/SKILL.md`,
    });
  }

  // Sort by day, then by name
  skills.sort((a, b) => a.day - b.day || a.name.localeCompare(b.name));

  const index = {
    generated_at: new Date().toISOString(),
    total_skills: skills.length,
    total_commands: skills.reduce((sum, s) => sum + (s.commands?.length || 0), 0),
    skills,
  };

  const outPath = path.join(__dirname, '../skills/index.json');
  fs.writeFileSync(outPath, JSON.stringify(index, null, 2));

  console.log(`✅ Generated skills/index.json`);
  console.log(`   Skills: ${index.total_skills}`);
  console.log(`   Commands: ${index.total_commands}`);
}

main().catch(console.error);
