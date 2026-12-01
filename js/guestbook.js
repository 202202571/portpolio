const GQL_URL = "https://yx7k273tfzdlddvk5kbfyurbxy.appsync-api.ap-northeast-2.amazonaws.com/graphql";
const API_KEY = "da2-qof44p3p7nb2nojpvjqspo7woe";

const CREATE = `mutation($name:String!,$message:String!){
  createGuestbook(name:$name,message:$message){ id name message createdAt } }`;
const LIST = `query($limit:Int,$nextToken:String){
  listGuestbooks(limit:$limit,nextToken:$nextToken){ items{ id name message createdAt } nextToken } }`;

async function gql(query, variables) {
  const res = await fetch(GQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": API_KEY },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);
  return json.data;
}

const $ = (id) => document.getElementById(id);
let nextToken = null;

function render(items, append) {
  const list = $("gb-list");
  if (!append) list.innerHTML = "";
  items.forEach((it) => {
    const li = document.createElement("li");
    const meta = document.createElement("div");
    meta.className = "meta";
    const head = document.createElement("strong");
    head.textContent = it.name;
    const date = document.createElement("time");
    date.textContent = new Date(it.createdAt).toLocaleString("ko-KR");
    const msg = document.createElement("p");
    msg.textContent = it.message;          // textContent → 스크립트 삽입 방지
    meta.append(head, date);
    li.append(meta, msg);
    list.appendChild(li);
  });
}

async function loadList(append = false) {
  try {
    const data = await gql(LIST, { limit: 10, nextToken: append ? nextToken : null });
    nextToken = data.listGuestbooks.nextToken;
    render(data.listGuestbooks.items, append);
    $("gb-more").hidden = !nextToken;
  } catch (err) {
    console.error(err);
    $("gb-status").textContent = "목록을 불러오지 못했습니다.";
  }
}

$("gb-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("gb-status").textContent = "";
  const name = $("gb-name").value.trim();
  const message = $("gb-message").value.trim();
  $("gb-name-err").textContent = name.length < 1 || name.length > 20 ? "이름은 1~20자로 입력하세요." : "";
  $("gb-msg-err").textContent = message.length < 1 || message.length > 200 ? "메시지는 1~200자로 입력하세요." : "";
  if ($("gb-name-err").textContent || $("gb-msg-err").textContent) return;   // 저장 안 함

  const btn = e.submitter ?? $("gb-form").querySelector("button");
  btn.disabled = true;                     // 중복 등록 방지
  try {
    await gql(CREATE, { name, message });
    $("gb-form").reset();
    await loadList(false);                 // 새 글이 맨 위로
    $("gb-status").textContent = "등록되었습니다";
  } catch (err) {
    $("gb-status").textContent = "등록 실패: " + err.message;
  } finally {
    btn.disabled = false;
  }
});

$("gb-more").addEventListener("click", () => loadList(true));
loadList();
