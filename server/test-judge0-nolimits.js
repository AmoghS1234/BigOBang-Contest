async function run() {
  const code = `#include <iostream>
using namespace std;
int main() { cout << "hello" << endl; return 0; }`;
  const req = { source_code: code, language_id: 54 };
  const res = await fetch('http://localhost:2358/submissions?base64_encoded=false&wait=true', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req)
  });
  const data = await res.json();
  console.log(`status=${data.status?.id} msg=${data.message} stdout=${data.stdout}`);
}
run();
