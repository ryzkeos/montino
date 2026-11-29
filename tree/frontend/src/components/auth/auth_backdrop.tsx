const LEVELS = 7;
const WIDTH = 160;
const TOP = 7;
const STEP = 14.5;
const STORY_PATH = [1, 1, 0, 1, 1, 0];

interface Point {
  x: number;
  y: number;
}

const point_at = (level: number, index: number): Point => ({
  x: ((index + 0.5) / 2 ** (level - 1)) * WIDTH,
  y: TOP + (level - 1) * STEP,
});

const edge_path = (from: Point, to: Point): string => {
  const reach = (to.y - from.y) * 0.55;
  return `M${from.x} ${from.y}C${from.x} ${from.y + reach} ${to.x} ${to.y - reach} ${to.x} ${to.y}`;
};

const build_story = (): { index: number; level: number }[] => {
  const steps = [{ level: 1, index: 0 }];
  let index = 0;
  STORY_PATH.forEach((bit, position) => {
    index = index * 2 + bit;
    steps.push({ level: position + 2, index });
  });
  return steps;
};

export const AuthBackdrop = () => {
  const edges: { key: string; d: string }[] = [];
  const nodes: { key: string; x: number; y: number }[] = [];
  for (let level = 1; level <= LEVELS; level += 1) {
    for (let index = 0; index < 2 ** (level - 1); index += 1) {
      const here = point_at(level, index);
      nodes.push({ key: `${level}-${index}`, ...here });
      if (level > 1) edges.push({ key: `${level}-${index}`, d: edge_path(point_at(level - 1, Math.floor(index / 2)), here) });
    }
  }
  const story = build_story();

  return (
    <svg className="auth_backdrop" viewBox={`0 0 ${WIDTH} 100`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g className="auth_backdrop_edges">
        {edges.map((edge) => (
          <path key={edge.key} d={edge.d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g className="auth_backdrop_nodes">
        {nodes.map((node) => (
          <circle key={node.key} cx={node.x} cy={node.y} r={0.55} />
        ))}
      </g>
      <g className="auth_backdrop_story">
        {story.slice(1).map((step, position) => {
          const parent = story[position];
          return (
            <path
              key={`edge-${step.level}`}
              className="auth_backdrop_story_edge"
              d={edge_path(point_at(parent.level, parent.index), point_at(step.level, step.index))}
              pathLength={1}
              style={{ animationDelay: `${0.25 + position * 0.28}s` }}
            />
          );
        })}
        {story.map((step, position) => {
          const here = point_at(step.level, step.index);
          return (
            <circle
              key={`node-${step.level}`}
              className="auth_backdrop_story_node"
              cx={here.x}
              cy={here.y}
              r={step.level === 1 ? 1.1 : 0.9}
              style={{ animationDelay: `${position === 0 ? 0 : 0.25 + (position - 1) * 0.28 + 0.2}s` }}
            />
          );
        })}
      </g>
    </svg>
  );
};
