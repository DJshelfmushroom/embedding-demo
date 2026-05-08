import { GraphCanvas } from './components/GraphCanvas/GraphCanvas'
import { SearchBar } from './components/SearchBar/SearchBar'
import { ClusterFilter } from './components/ClusterFilter/ClusterFilter'
import { NodeDetailPanel } from './components/NodeDetailPanel/NodeDetailPanel'
import { AddEmbeddingForm } from './components/AddEmbeddingForm/AddEmbeddingForm'
import { Tooltip } from './components/Tooltip/Tooltip'
import { CustomNodeList } from './components/CustomNodeList/CustomNodeList'
import { useEmbeddingStore } from './store/useEmbeddingStore'

export default function App() {
  const nodeCount = useEmbeddingStore(s => s.nodes.length)
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="sidebar-title">Embedding Graph</span>
          <span className="node-count">{nodeCount} nodes</span>
        </div>
        <SearchBar />
        <ClusterFilter />
        <CustomNodeList />
        <div className="sidebar-spacer" />
        <AddEmbeddingForm />
      </aside>
      <main className="canvas-container">
        <GraphCanvas />
        <Tooltip />
        <NodeDetailPanel />
      </main>
    </div>
  )
}
