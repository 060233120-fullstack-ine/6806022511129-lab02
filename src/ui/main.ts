// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems} from "../data/store";
import { addItem, borrowItem, listAvailable, removeItem, returnItem }  from "../domain/borrowRules";
// CP5–CP6: import ฟังก์ชันที่ต้องใช้เพิ่ม เช่น
// import { listAvailable, borrowItem } from "../domain/borrowRules";
// import { saveItems } from "../data/store";



// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const nameInput = document.querySelector("#new-name");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(nameInput instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const createActionButton = (
  label: string,
  action: "borrow" | "return" | "remove",
  id: number,
): HTMLButtonElement => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = String(id);
  return button;
};

const render = (current: readonly Equipment[]): void => {
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;
  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const label = document.createElement("span");
    label.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? ""}ยืม`;

    const toggleBtn =
      item.status === "available"
        ? createActionButton("ยืม", "borrow", item.id)
        : createActionButton("คืน", "return", item.id);
    const removeBtn = createActionButton("ลบ", "remove", item.id);

    li.append(label, toggleBtn, removeBtn);
    list.append(li);
  }
};

// ---------- CP6 event ----------
const runMutation = (mutate: () => void): void => {
  try {
    mutate();
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runMutation(() => {
    items = addItem(items, nameInput.value);
    nameInput.value = "";
  });
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "borrow") {
    runMutation(() => {
      items = borrowItem(items, id, USER_ID);
    });
  } else if (action === "return") {
    runMutation(() => {
      items = returnItem(items, id);
    });
  } else if (action === "remove") {
    runMutation(() => {
      items = removeItem(items, id);
    });
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
