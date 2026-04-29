async function run() {
  const req = {
    source_code: "print('hello')",
    language_id: 71,
    stdin: "",
  };
  const res = await fetch('http://localhost:2358/submissions?base64_encoded=false&wait=true', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req)
  });
  console.log(await res.json());
}
run();
