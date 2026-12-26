const url = "http://localhost:8080/api/v1/claims/14/cancel";
const options = { method: "PATCH", 
    headers: {Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiUkVDSVBJRU5UIiwiaWF0IjoxNzk4MjEyNTgwLCJleHAiOjE3OTgyOTg5ODAsInN1YiI6IjgifQ.uvJm-akHcDGXn_c6QVUIN_TwI-44PWcpKbILf29yjPs"}};

const results = await Promise.all([fetch(url, options),fetch(url, options)]);
console.log(results.map((r) => r.status ) );