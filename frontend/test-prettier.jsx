import React, { useState } from 'react';

export default function TestPrettier() {
  const [count, setCount] = useState(0);
  function handleClick() {
    setCount(count + 1);
  }
  return (
    <div style={{ padding: '20px' }}>
      <h1> Prettier Test </h1>
      <p>count: {count}</p>
      <button onClick={handleClick}> +1 </button>
    </div>
  );
}
