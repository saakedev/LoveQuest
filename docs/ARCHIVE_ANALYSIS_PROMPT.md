# Archive Analysis Prompt (Hallucination-Proof)

## Instructions for Future Kiro Session

You are tasked with systematically analyzing the complete LoveQuest project context. Follow this EXACT process:

### Phase 1: Archive Reading (Systematic)
Read `docs/old/archive` in 500-line chunks using this pattern:

1. **Read lines 1-500**
   - Summarize key insights in 3-4 bullet points
   - Note any personality data, feature requests, or implementation needs
   - Flag any contradictions or unclear requirements

2. **Read lines 501-1000** 
   - Summarize key insights
   - Compare with previous chunk - note evolution of conversation
   - Update understanding of user's actual needs

3. **Continue pattern until complete file read**
   - Each chunk: summarize, compare, update understanding
   - Track conversation evolution and user frustration points
   - Note where ChatGPT went off-track vs user's real needs

### Phase 2: Context Synthesis
After reading complete archive, create synthesis document:

```markdown
## Archive Analysis Summary
- **Total lines read**: [number]
- **Key conversation phases**: [list major shifts]
- **User's actual requirements**: [concrete list]
- **ChatGPT's mistakes**: [where it went wrong]
- **Personality data quality**: [assessment]
- **Implementation clarity**: [what user actually needs]
```

### Phase 3: Documentation Audit
Analyze EVERY file in the project directory:

#### Current Docs Inventory
```bash
# Run this command first
find . -name "*.md" -o -name "*.json" -o -name "*.ts" -o -name "*.tsx" | head -20
```

#### For Each Doc File:
1. **Read the file completely**
2. **Assess alignment with user goals**:
   - ✅ Aligned: Matches user's actual needs from archive
   - ⚠️ Partial: Some alignment but missing key elements  
   - ❌ Misaligned: Doesn't match user's real requirements
   - 🔍 Unknown: Need more context to assess

3. **Check for hallucinations**:
   - Does it reference features that don't exist?
   - Does it assume implementation that isn't done?
   - Does it contradict user's stated requirements?

#### Missing Critical Docs Check:
- [ ] `.kiro/` folder exists with steering files
- [ ] Quest generation specification
- [ ] Shop/coupon system specification  
- [ ] Personality profile implementation guide
- [ ] Content replacement templates
- [ ] 48-hour MVP roadmap
- [ ] Technical implementation schemas

### Phase 4: Specification Creation
Based on archive analysis, create missing specs:

1. **Quest System Spec** - How to generate quests from personality profile
2. **Shop System Spec** - Coupon categories and personality mapping
3. **Content Templates** - Personalized copy to replace demos
4. **Implementation Roadmap** - Concrete steps for Aug 10-11 deadline

### Phase 5: Kiro Steering Setup
Create `.kiro/steering/` folder with:
- `project-context.md` - Core project understanding
- `personality-profile.md` - Key traits for implementation
- `implementation-focus.md` - What to build vs avoid
- `deadline-constraints.md` - Aug 10-11 timeline requirements

## Anti-Hallucination Rules

### NEVER:
- Assume features exist without code evidence
- Create theoretical frameworks without implementation plans
- Reference capabilities not mentioned in archive
- Make up technical details not specified by user

### ALWAYS:
- Quote specific lines from archive when making claims
- Distinguish between "user said" vs "I infer"
- Flag uncertainty with "UNCLEAR:" prefix
- Provide concrete implementation steps, not theory

### Validation Checks:
Before creating any spec, ask:
1. Did the user explicitly request this?
2. Is this needed for the Aug 10-11 deadline?
3. Does this align with "no AI chat" constraint?
4. Is this implementable with current tech stack?

## Output Format

Create these files in order:
1. `docs/ARCHIVE_ANALYSIS_COMPLETE.md` - Full archive synthesis
2. `docs/DOCUMENTATION_AUDIT.md` - Every file assessment
3. `docs/MISSING_SPECS_LIST.md` - What needs to be created
4. `docs/IMPLEMENTATION_PRIORITY.md` - Ordered task list for deadline
5. `.kiro/steering/project-context.md` - Core context for future sessions

## Success Criteria
- [ ] Complete archive read with no gaps
- [ ] Every project file analyzed and assessed
- [ ] Clear distinction between user needs vs ChatGPT hallucinations
- [ ] Concrete implementation roadmap for Aug 10-11
- [ ] Proper Kiro steering setup for future consistency