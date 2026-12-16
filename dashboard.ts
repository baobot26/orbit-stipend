import {
  csv,
  demoOwner,
  display,
  units,
  loadFund,
  totals,
  type Row,
} from "./fund.ts";
const el = (id: string) => document.getElementById(id)!;
const owner = el("owner") as HTMLInputElement;
const compact = (key: string) => key.slice(0, 6) + "…" + key.slice(-6);
const groups = [
  "All",
  "Ready to claim",
  "Ready to reclaim",
  "Claimed",
  "Reclaimed",
];
const names = [
  "Total reserved",
  "Awaiting claim",
  "Recoverable",
  "Claimed",
  "Reclaimed",
];
function item(tag: string, text: string) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
export function dashboard(
  run: (work: () => Promise<void>) => Promise<void>,
  wallet: () => Promise<string>,
) {
  let active = "",
    pages = 1,
    filter = "All",
    rows: Row[] = [];
  const route = (address: string) => "#dashboard/" + address;
  el("sample").setAttribute("href", route(demoOwner));
  function paint() {
    const scope = rows.filter(
      (row) => filter === "All" || row.status === filter,
    );
    const sums = totals(rows);
    const cards = el("cards");
    cards.replaceChildren();
    groups.forEach((key, i) => {
      const card = document.createElement("button");
      card.setAttribute("aria-pressed", String(filter === key));
      card.dataset.group = key;
      card.append(
        item("span", names[i]),
        item("strong", display(sums.get(key) ?? 0n)),
        item("span", "XLM"),
      );
      card.onclick = () => {
        filter = key;
        paint();
        (cards.children[i] as HTMLElement).focus({ preventScroll: true });
      };
      cards.append(card);
    });
    el("count").textContent =
      (filter === "All" ? "All stipends" : names[groups.indexOf(filter)]) +
      " · " +
      scope.length;
    const list = el("entries");
    list.replaceChildren();
    el("export").hidden = !scope.length;
    if (!scope.length)
      list.append(
        item(
          "p",
          rows.length
            ? "No stipends in this category."
            : "No verified Orbit stipends in the loaded history.",
        ),
      );
    for (const row of scope) {
      const link = document.createElement("a");
      link.href = "#" + row.id;
      link.dataset.state = row.status;
      const who = item("strong", compact(row.recipient));
      who.title = row.recipient;
      who.append(item("small", "ID …" + row.id.slice(-8)));
      const date = item(
        "span",
        new Date(row.end * 1000).toISOString().replace("T", " ").slice(0, 19),
      );
      date.prepend(item("small", "Deadline · UTC"));
      const amount = item("b", display(units(row.amount)) + " XLM");
      const badge = item("span", row.status);
      badge.className = "badge";
      link.append(
        who,
        date,
        amount,
        badge,
        item(
          "span",
          row.status === "Ready to reclaim" ? "Reclaim →" : "Receipt →",
        ),
      );
      list.append(link);
    }
    el("export").onclick = () => {
      const url = URL.createObjectURL(
        new Blob([csv(scope)], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download =
        "orbit-" +
        active.slice(-8) +
        "-" +
        filter.replaceAll(" ", "-") +
        ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }
  async function load(key: string) {
    if (active !== key) {
      pages = 1;
      filter = "All";
    }
    active = key;
    el("entries").replaceChildren();
    owner.value = key;
    el("source").textContent =
      (key === demoOwner ? "Video organizer · " : "Viewing · ") + compact(key);
    el("sample").hidden = key === demoOwner;
    el("report").hidden = true;
    el("more").hidden = true;
    el("coverage").classList.remove("warning");
    el("coverage").textContent = "Checking Horizon history…";
    el("message").textContent = "";
    try {
      const result = await loadFund(key, pages);
      rows = result.rows;
      const note = el("coverage");
      note.classList.toggle("warning", result.more || !!result.missing);
      note.textContent = [
        result.missing
          ? result.missing + " unverified · excluded from totals."
          : "",
        result.more ? "Partial history. Load older operations below." : "",
        "Verified reservations only · " +
          new Date(result.time * 1000)
            .toISOString()
            .replace("T", " ")
            .slice(0, 19) +
          " UTC · Select a total to filter.",
      ]
        .filter(Boolean)
        .join(" ");
      el("more").hidden = !result.more;
      if (result.missing && !rows.length) {
        note.textContent += " No totals could be verified.";
        return;
      }
      el("report").hidden = false;
      paint();
    } catch (e) {
      el("coverage").textContent = "Totals unavailable.";
      throw e;
    }
  }
  const go = (key: string) => {
    if (!/^G[A-Z2-7]{55}$/.test(key)) {
      el("message").textContent = "Enter a valid organizer G address.";
      return;
    }
    if (location.hash === route(key)) void run(() => load(key));
    else location.hash = route(key);
  };
  el("searchFund").onsubmit = (e) => {
    e.preventDefault();
    go(owner.value.trim());
  };
  el("mine").onclick = () =>
    run(async () => {
      const key = await wallet();
      if (location.hash === route(key)) await load(key);
      else location.hash = route(key);
    });
  el("reloadFund").onclick = () => run(() => load(active));
  el("more").onclick = () =>
    run(async () => {
      pages++;
      await load(active);
    });
  return load;
}
