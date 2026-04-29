// load-test.js
const API_URL = 'http://localhost:3001/api/execute'; // Use internal port for load testing

// The O(N) C++ solution using the required function prototype
const cppSolution = `
#include <vector>
#include <algorithm>

using namespace std;

long long max_fuel_surge(int n, vector<long long>& readings) {
    if (n < 2) return 0;
    
    long long min_reading = readings[0];
    long long max_surge = 0; // Initialize to 0 instead of readings[1] - readings[0]
    
    for (int i = 1; i < n; i++) {
        long long current_surge = readings[i] - min_reading;
        
        if (current_surge > max_surge) {
            max_surge = current_surge;
        }
        
        if (readings[i] < min_reading) {
            min_reading = readings[i];
        }
    }
    
    return max_surge;
}
`;

const payload = {
  teamId: 'load-tester-squad',
  problemId: '2-1',
  language: 'cpp', // Changed to C++
  code: cppSolution
};

const REQUEST_COUNT = 30; // Limit to 30 due to rate limiting

async function fireRequest(id, stats) {
  const startTime = Date.now();
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const data = await res.json();
    const timeTaken = Date.now() - startTime;
    
    stats.times.push(timeTaken);
    
    if (res.ok && data.status === 'success') {
      console.log(`✅ Req ${id.toString().padStart(2, '0')} | PASS | Time: ${timeTaken}ms`);
      stats.success++;
    } else {
      console.log(`❌ Req ${id.toString().padStart(2, '0')} | FAIL (${res.status}) | ${data.message || 'Wrong Answer'}`);
      stats.fail++;
    }
  } catch (err) {
    const timeTaken = Date.now() - startTime;
    stats.times.push(timeTaken);
    console.log(`💥 Req ${id.toString().padStart(2, '0')} | CRASH | Time: ${timeTaken}ms | ${err.message}`);
    stats.crash++;
  }
}

async function runLoadTest() {
  console.log(`🚀 Firing ${REQUEST_COUNT} concurrent C++ executions to Judge0...\n`);
  
  const stats = { times: [], success: 0, fail: 0, crash: 0 };
  const promises = [];
  const globalStart = Date.now();
  
  for (let i = 1; i <= REQUEST_COUNT; i++) {
    promises.push(fireRequest(i, stats));
  }

  await Promise.all(promises);
  const globalTime = Date.now() - globalStart;
  
  const avgTime = (stats.times.reduce((a, b) => a + b, 0) / stats.times.length).toFixed(0);
  const maxTime = Math.max(...stats.times);
  const minTime = Math.min(...stats.times);

  console.log(`\n🏁 Load Test Complete in ${globalTime}ms`);
  console.log(`📊 --- PERFORMANCE METRICS ---`);
  console.log(`   Total Requests: ${REQUEST_COUNT}`);
  console.log(`   ✅ Success: ${stats.success}`);
  console.log(`   ❌ Failed:  ${stats.fail}`);
  console.log(`   💥 Crashed: ${stats.crash}`);
  console.log(`   ⏱️ Avg Time: ${avgTime}ms per request`);
  console.log(`   🐢 Max Time: ${maxTime}ms (Longest wait in queue)`);
  console.log(`   🐇 Min Time: ${minTime}ms (Fastest compilation + execution)`);
  console.log(`------------------------------\n`);
}

runLoadTest();
