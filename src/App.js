import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const CollatzVisualization = () => {
  const [startingNumber, setStartingNumber] = useState(27);
  const [selectedNumbers, setSelectedNumbers] = useState([27]);
  const [animationStep, setAnimationStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showMultiple, setShowMultiple] = useState(false);

  const generateCollatzSequence = (n) => {
    const sequence = [n];
    let current = n;
    let steps = 0;
    let maxValue = n;

    while (current !== 1 && steps < 10000) {
      if (current % 2 === 0) {
        current = current / 2;
      } else {
        current = current * 3 + 1;
      }
      sequence.push(current);
      maxValue = Math.max(maxValue, current);
      steps++;
    }

    return { sequence, steps, maxValue };
  };

  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const sequenceData = useMemo(() => {
    if (showMultiple) {
      const allSequences = selectedNumbers.map((num, index) => {
        const { sequence, steps, maxValue } = generateCollatzSequence(num);
        return {
          startingNumber: num,
          sequence,
          steps,
          maxValue,
          color: colors[index % colors.length]
        };
      });

      const maxLength = Math.max(...allSequences.map(s => s.sequence.length));
      const chartData = [];

      for (let i = 0; i < maxLength; i++) {
        const point = { step: i };
        allSequences.forEach(seq => {
          if (i < seq.sequence.length) {
            point[`seq_${seq.startingNumber}`] = seq.sequence[i];
          }
        });
        chartData.push(point);
      }

      return { sequences: allSequences, chartData };
    } else {
      const { sequence, steps, maxValue } = generateCollatzSequence(startingNumber);
      const chartData = sequence.map((value, index) => ({
        step: index,
        value: value
      }));

      return {
        sequences: [{ startingNumber, sequence, steps, maxValue, color: colors[0] }],
        chartData
      };
    }
  }, [startingNumber, selectedNumbers, showMultiple]);

  // Fixed animation effect
  useEffect(() => {
    let timer;

    if (isAnimating && !showMultiple) {
      const sequence = sequenceData.sequences[0].sequence;
      if (animationStep < sequence.length - 1) {
        timer = setTimeout(() => {
          setAnimationStep(prev => prev + 1);
        }, 300); // Slightly slower for better visibility
      } else {
        setIsAnimating(false);
      }
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [isAnimating, animationStep, showMultiple]); // Removed sequenceData dependency to prevent issues

  // Reset animation when starting number changes or switching modes
  useEffect(() => {
    setAnimationStep(0);
    setIsAnimating(false);
  }, [startingNumber, showMultiple]);

  const startAnimation = () => {
    setAnimationStep(0);
    setIsAnimating(true);
  };

  const addNumber = () => {
    if (!selectedNumbers.includes(startingNumber) && selectedNumbers.length < 8) {
      setSelectedNumbers([...selectedNumbers, startingNumber]);
    }
  };

  const removeNumber = (num) => {
    setSelectedNumbers(selectedNumbers.filter(n => n !== num));
  };

  const currentSequence = sequenceData.sequences[0];
  const animatedData = showMultiple
    ? sequenceData.chartData
    : sequenceData.chartData.slice(0, animationStep + 1);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-center">Collatz Conjecture Visualization</h1>

      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-gray-700">
          <strong>The Collatz Conjecture (3n+1 problem):</strong> Start with any positive integer n.
          If n is even, divide it by 2. If n is odd, multiply by 3 and add 1.
          Repeat until you reach 1. The conjecture states this process always reaches 1.
        </p>
      </div>

      {/* Controls */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">Starting Number:</label>
            <input
              type="number"
              min="1"
              max="10000"
              value={startingNumber}
              onChange={(e) => setStartingNumber(parseInt(e.target.value) || 1)}
              className="w-20 p-1 border rounded"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="multiple"
              checked={showMultiple}
              onChange={(e) => setShowMultiple(e.target.checked)}
            />
            <label htmlFor="multiple" className="text-sm">Compare multiple sequences</label>
          </div>

          {showMultiple && (
            <button
              onClick={addNumber}
              disabled={selectedNumbers.includes(startingNumber) || selectedNumbers.length >= 8}
              className="px-3 py-1 bg-blue-500 text-white rounded text-sm disabled:opacity-50"
            >
              Add Number
            </button>
          )}

          {!showMultiple && (
            <button
              onClick={startAnimation}
              disabled={isAnimating}
              className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
            >
              {isAnimating ? 'Animating...' : 'Animate Sequence'}
            </button>
          )}
        </div>

        {showMultiple && selectedNumbers.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedNumbers.map((num, index) => (
              <span
                key={num}
                className="px-2 py-1 rounded text-sm flex items-center space-x-1"
                style={{ backgroundColor: `${colors[index % colors.length]}20`, color: colors[index % colors.length] }}
              >
                <span>{num}</span>
                <button
                  onClick={() => removeNumber(num)}
                  className="ml-1 text-xs"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border rounded-lg p-4 mb-6">
        <h3 className="text-lg font-semibold mb-4">
          {showMultiple ? 'Sequence Comparison' : `Collatz Sequence for ${startingNumber}`}
        </h3>
        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer>
            <LineChart data={animatedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="step"
                label={{ value: 'Step', position: 'insideBottom', offset: -10 }}
              />
              <YAxis
                scale="log"
                domain={['dataMin', 'dataMax']}
                label={{ value: 'Value (log scale)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip
                formatter={(value, name) => [
                  value,
                  showMultiple ? `Starting ${name.replace('seq_', '')}` : 'Value'
                ]}
              />
              {showMultiple && <Legend />}

              {showMultiple ? (
                sequenceData.sequences.map((seq) => (
                  <Line
                    key={seq.startingNumber}
                    type="monotone"
                    dataKey={`seq_${seq.startingNumber}`}
                    stroke={seq.color}
                    strokeWidth={2}
                    dot={false}
                    name={seq.startingNumber.toString()}
                    connectNulls={false}
                  />
                ))
              ) : (
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                  animationDuration={0}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {sequenceData.sequences.map((seq) => (
          <div key={seq.startingNumber} className="bg-white border rounded-lg p-4">
            <div className="text-center">
              <div className="text-2xl font-bold" style={{ color: seq.color }}>
                {seq.startingNumber}
              </div>
              <div className="text-sm text-gray-600 mb-2">Starting Number</div>

              <div className="space-y-1 text-sm">
                <div><strong>Steps to reach 1:</strong> {seq.steps}</div>
                <div><strong>Highest value:</strong> {seq.maxValue.toLocaleString()}</div>
                <div><strong>Peak at step:</strong> {seq.sequence.indexOf(seq.maxValue)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!showMultiple && isAnimating && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-center">
            <div className="text-lg font-semibold">
              Step {animationStep}: {currentSequence.sequence[animationStep]}
            </div>
            <div className="text-sm text-gray-600">
              {animationStep > 0 && (
                <>
                  {currentSequence.sequence[animationStep - 1]} → {currentSequence.sequence[animationStep]}
                  {' '}
                  ({currentSequence.sequence[animationStep - 1] % 2 === 0
                    ? `÷ 2 = ${currentSequence.sequence[animationStep]}`
                    : `× 3 + 1 = ${currentSequence.sequence[animationStep]}`})
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-semibold mb-2">Try these interesting numbers:</h4>
        <div className="flex flex-wrap gap-2">
          {[3, 7, 15, 27, 31, 63, 127, 255, 383].map(num => (
            <button
              key={num}
              onClick={() => setStartingNumber(num)}
              className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm transition-colors"
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CollatzVisualization;
