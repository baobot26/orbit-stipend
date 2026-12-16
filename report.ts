import { inspect, summary, type Campaign } from "./campaign.ts";
import { csv, display, units, type Row } from "./fund.ts";
import { now, horizon } from "./stellar.ts";

const el = (id: string) => document.getElementById(id)!;
const utc = (t: number) =>
  new Date(t * 1000).toISOString().replace("T", " ").replace(".000Z", " UTC");
function node(tag: string, text: string) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
function saveCSV(text: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export async function report(
  c: Campaign,
  created: string,
  claim: (ids: string[]) => void,
) {
  const time = await now();
  const rows = await inspect(c, time);
  const { amounts, total, percent } = summary(c, rows);
  const cards = el("campaignTotals"),
    bar = el("distribution");
  cards.replaceChildren();
  bar.replaceChildren();
  const card = (label: string, amount: bigint, color: string) => {
    const box = node("div", "");
    box.style.setProperty("--tone", color);
    box.append(node("small", label), node("strong", display(amount) + " XLM"));
    cards.append(box);
    if (label !== "Reserved" && amount) {
      const part = node("div", "");
      part.style.background = color;
      part.style.flexGrow = String(Number(amount) / Number(total));
      bar.append(part);
    }
  };
  card("Reserved", total, "#18243c");
  card("Claimed", amounts.Claimed, "#178465");
  card("Recovered", amounts.Reclaimed, "#475fc0");
  card("Awaiting claim", amounts["Ready to claim"], "#c97522");
  card("Recoverable", amounts["Ready to reclaim"], "#ac4836");
  if (amounts.Unverified) card("Unverified", amounts.Unverified, "#697180");
  const facts = el("campaignFacts");
  facts.replaceChildren(
    node(
      "strong",
      percent +
        "% settled · " +
        rows.filter(Boolean).length +
        "/" +
        rows.length +
        " verified",
    ),
    node(
      "div",
      "Reserved " +
        utc(Date.parse(created) / 1000) +
        " · Deadline " +
        utc(c.end),
    ),
    node("div", "Ledger time " + utc(time)),
    node("div", "Organizer " + c.owner),
  );
  const verified = rows.filter((r): r is Row => !!r);
  if (amounts.Unverified)
    facts.append(
      node(
        "b",
        "Incomplete history. Refresh to verify missing receipts before exporting.",
      ),
    );
  el("exportCampaign").hidden = !!amounts.Unverified;
  el("exportCampaign").onclick = () =>
    saveCSV(csv(verified), "settlement-" + c.hash.slice(0, 10));
  el("printCampaign").onclick = () => window.print();
  el("shareCampaign").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      el("message").textContent = "Report link copied.";
    } catch {
      el("message").textContent = "Copy the report URL from your address bar.";
    }
  };
  const selected = new Set<string>();
  const eligible = verified.filter((r) => r.status === "Ready to reclaim");
  const boxes: HTMLInputElement[] = [];
  const update = () => {
    const sum = eligible.reduce(
      (n, r) => n + (selected.has(r.id) ? units(r.amount) : 0n),
      0n,
    );
    el("selectAll").textContent =
      selected.size === eligible.length
        ? "Clear selection"
        : "Select all expired";
    el("recoveryTotal").textContent =
      selected.size + " selected · " + display(sum) + " XLM";
    el("recover").hidden = !selected.size;
  };
  rows.forEach((r, i) => {
    const line = el("receipts").children[i];
    const info = node("div", "");
    info.className = "outcome";
    info.append(node("strong", r?.status ?? "Unverified"));
    if (r?.finish) {
      const time = utc(Date.parse(r.finish.created_at) / 1000);
      const proof = document.createElement("a");
      proof.href = horizon + "/transactions/" + r.finish.transaction_hash;
      proof.target = "_blank";
      proof.rel = "noreferrer";
      proof.textContent = time + " ↗";
      const date = node("small", "");
      date.append(proof);
      info.append(
        date,
        node("small", time + " · " + r.finish.transaction_hash),
      );
    }
    line.insertBefore(info, line.lastChild);
    if (r?.status === "Ready to reclaim") {
      const box = document.createElement("input");
      box.type = "checkbox";
      box.value = r.id;
      box.setAttribute(
        "aria-label",
        "Reclaim " + r.amount + " XLM from reservation for " + r.recipient,
      );
      box.onchange = () => {
        if (box.checked) selected.add(r.id);
        else selected.delete(r.id);
        update();
      };
      boxes.push(box);
      line.prepend(box);
    }
  });
  el("selectAll").onclick = () => {
    const all = selected.size === eligible.length;
    selected.clear();
    for (const box of boxes) {
      box.checked = !all;
      if (!all) selected.add(box.value);
    }
    update();
  };
  el("recover").onclick = () => claim([...selected]);
  update();
  el("bulk").hidden = !eligible.length;
  el("settlement").hidden = false;
}
