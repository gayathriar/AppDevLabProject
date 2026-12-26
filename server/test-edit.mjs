const base = "http://localhost:8080/api/v1/listings/9"

const send = (url, method, token, body) =>
    fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`,
            "Content-type": "application/json" },
            body: JSON.stringify(body),
        });


const result = await Promise.all(
    [send(base, "PATCH", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiRE9OT1IiLCJpYXQiOjE3OTgyNTgxMDksImV4cCI6MTc5ODM0NDUwOSwic3ViIjoiOSJ9._RMDmXu5po7XxcWjvhjjYr1Wi89CqXH8Zv4zLGy4_3s",
        {total_servings: 45}),
        send(`${base}/claims`, "POST", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiUkVDSVBJRU5UIiwiaWF0IjoxNzk4MjEyNTgwLCJleHAiOjE3OTgyOTg5ODAsInN1YiI6IjgifQ.uvJm-akHcDGXn_c6QVUIN_TwI-44PWcpKbILf29yjPs",
            {servings: 5}),
    ]);
console.log(result)
console.log(result.map((r) => r.status));
