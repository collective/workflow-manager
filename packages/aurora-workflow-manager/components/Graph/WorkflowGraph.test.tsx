import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { workflowFixture } from '../fixtures';
import WorkflowGraph from './WorkflowGraph';

vi.mock('../../api', () => ({
  addTransition: vi.fn(),
  updateState: vi.fn(),
}));

beforeAll(() => {
  // jsdom lays nothing out. React Flow draws an edge only once its nodes are
  // measured, so give every element a size and report each observed node.
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => 100,
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 100,
  });
  // React Flow reads the zoom of the viewport from a DOMMatrix, which jsdom lacks.
  globalThis.DOMMatrixReadOnly = class {
    m11 = 1;
    m22 = 1;
    m41 = 0;
    m42 = 0;
  } as unknown as typeof DOMMatrixReadOnly;
  globalThis.ResizeObserver = class {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe(target: Element) {
      this.callback([{ target } as ResizeObserverEntry], this as never);
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('WorkflowGraph', () => {
  it('selects the state whose node is clicked', async () => {
    const onSelectItem = vi.fn();
    const { container } = render(
      <WorkflowGraph workflow={workflowFixture} onSelectItem={onSelectItem} />,
    );

    const node = await waitFor(() => {
      const found = container.querySelector(
        '.react-flow__node[data-id="draft"]',
      );
      expect(found).not.toBeNull();
      return found as Element;
    });
    fireEvent.click(node);

    expect(onSelectItem).toHaveBeenCalledWith({ kind: 'state', id: 'draft' });
  });

  it('selects the transition whose edge is clicked', async () => {
    const onSelectItem = vi.fn();
    const { container } = render(
      <WorkflowGraph workflow={workflowFixture} onSelectItem={onSelectItem} />,
    );

    const edge = await waitFor(() => {
      const found = container.querySelector('.react-flow__edge-interaction');
      expect(found).not.toBeNull();
      return found as Element;
    });
    fireEvent.click(edge);

    expect(onSelectItem).toHaveBeenCalledWith({
      kind: 'transition',
      id: 'submit',
    });
  });
});
