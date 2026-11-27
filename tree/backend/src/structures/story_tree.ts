import type { NodeType, StoryNodeData } from "../types/index.js";

export class TreeNode {
  data: StoryNodeData;
  children: TreeNode[] = [];
  parent: TreeNode | null = null;

  constructor(data: StoryNodeData) {
    this.data = data;
  }

  add_child(node: TreeNode): TreeNode {
    node.parent = this;
    this.children.push(node);
    return node;
  }

  remove_child(id: string): boolean {
    const index = this.children.findIndex((child) => child.data.id === id);
    if (index === -1) return false;
    this.children[index].parent = null;
    this.children.splice(index, 1);
    return true;
  }
}

export interface TraversalItem {
  id: string;
  type: NodeType;
  title: string;
  depth: number;
}

export type SerializedNode = StoryNodeData & { children: SerializedNode[] };

export class StoryTree {
  root: TreeNode;

  constructor(root_data: StoryNodeData) {
    this.root = new TreeNode(root_data);
  }

  find(id: string): TreeNode | null {
    const stack: TreeNode[] = [this.root];
    while (stack.length) {
      const node = stack.pop() as TreeNode;
      if (node.data.id === id) return node;
      for (let i = node.children.length - 1; i >= 0; i -= 1) stack.push(node.children[i]);
    }
    return null;
  }

  path_to(id: string): string[] {
    const node = this.find(id);
    const path: string[] = [];
    let current = node;
    while (current) {
      path.unshift(current.data.title);
      current = current.parent;
    }
    return node ? path : [];
  }

  depth_first(): TraversalItem[] {
    const result: TraversalItem[] = [];
    const visit = (node: TreeNode, depth: number): void => {
      result.push({ id: node.data.id, type: node.data.type, title: node.data.title, depth });
      for (const child of node.children) visit(child, depth + 1);
    };
    visit(this.root, 0);
    return result;
  }

  breadth_first(): TraversalItem[] {
    const result: TraversalItem[] = [];
    const queue: { node: TreeNode; depth: number }[] = [{ node: this.root, depth: 0 }];
    for (let head = 0; head < queue.length; head += 1) {
      const { node, depth } = queue[head];
      result.push({ id: node.data.id, type: node.data.type, title: node.data.title, depth });
      for (const child of node.children) queue.push({ node: child, depth: depth + 1 });
    }
    return result;
  }

  count(): number {
    return this.depth_first().length;
  }

  height(): number {
    return this.depth_first().reduce((max, item) => Math.max(max, item.depth), 0) + 1;
  }

  count_by_type(): Record<NodeType, number> {
    const counts: Record<NodeType, number> = { film: 0, act: 0, setting: 0, scene: 0, shot: 0, character: 0, line: 0 };
    for (const item of this.depth_first()) counts[item.type] += 1;
    return counts;
  }

  to_json(): SerializedNode {
    const serialize = (node: TreeNode): SerializedNode => ({
      ...node.data,
      children: node.children.map(serialize),
    });
    return serialize(this.root);
  }
}
