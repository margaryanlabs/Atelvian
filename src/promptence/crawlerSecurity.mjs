// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/crawlerSecurity.ts · Regenerate via scripts/import-promptence.mjs
export function robotsAllows(text, pathname) {
    const groups = [];
    let current = null;
    for (const rawLine of text.split(/\r?\n/)){
        const line = rawLine.replace(/#.*$/, "").trim();
        if (!line) continue;
        const separator = line.indexOf(":");
        if (separator < 0) continue;
        const key = line.slice(0, separator).trim().toLowerCase();
        const value = line.slice(separator + 1).trim();
        if (key === "user-agent") {
            if (!current || current.rules.length) {
                current = {
                    agents: [],
                    rules: []
                };
                groups.push(current);
            }
            current.agents.push(value.toLowerCase());
        } else if ((key === "allow" || key === "disallow") && current && value) current.rules.push({
            path: value,
            allow: key === "allow"
        });
    }
    const agent = "promptence-evidencecrawler";
    const matching = groups.map((group)=>({
            group,
            specificity: Math.max(-1, ...group.agents.map((candidate)=>candidate === "*" ? 0 : agent.includes(candidate) ? candidate.length : -1))
        })).filter((entry)=>entry.specificity >= 0);
    const mostSpecificAgent = Math.max(-1, ...matching.map((entry)=>entry.specificity));
    const selected = matching.filter((entry)=>entry.specificity === mostSpecificAgent).map((entry)=>entry.group);
    const matches = selected.flatMap((group)=>group.rules).map((rule)=>{
        const anchored = rule.path.endsWith("$");
        const source = (anchored ? rule.path.slice(0, -1) : rule.path).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
        return {
            ...rule,
            specificity: rule.path.replace(/[*$]/g, "").length,
            matches: new RegExp(`^${source}${anchored ? "$" : ""}`).test(pathname)
        };
    }).filter((rule)=>rule.matches).sort((a, b)=>b.specificity - a.specificity || Number(b.allow) - Number(a.allow));
    return matches[0]?.allow ?? true;
}
