const url = "http://localhost:8080/api/v1/claims/16/complete";
const options = { method: "POST", 
    headers: 
    {Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiRE9OT1IiLCJpYXQiOjE3OTgyNTgxMDksImV4cCI6MTc5ODM0NDUwOSwic3ViIjoiOSJ9._RMDmXu5po7XxcWjvhjjYr1Wi89CqXH8Zv4zLGy4_3s",
        "content-type" : "application/json"
    },
    body: JSON.stringify({ pickupCode : "574820"})};

console.log(url, options)
const results = await Promise.all([fetch(url, options),fetch(url, options)]);
console.log(results)
console.log(results.map((r) => r.status ) );