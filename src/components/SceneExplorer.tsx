import type { SceneObject } from '../runtime/playground'

export function SceneExplorer({ objects }: { objects: SceneObject[] }) {
  function branch(object: SceneObject, depth: number) {
    const children = objects.filter((child) => child.parentId === object.id)
    return <li key={object.id}>
      <details open={depth === 0}>
        <summary>{object.name} <small>· {object.className}</small></summary>
        <p>Parent · {objects.find((item) => item.id === object.parentId)?.name ?? 'Aucun'}</p>
        {object.size && <p>Size · ({object.size.join(', ')})</p>}
        {object.position && <p>Position · ({object.position.join(', ')})</p>}
        {object.anchored !== undefined && <p>Anchored · {String(object.anchored)}</p>}
        {children.length > 0 && <ul>{children.map((child) => branch(child, depth + 1))}</ul>}
      </details>
    </li>
  }
  return <section className="card playground-panel" aria-label="Explorer">
    <h2>Explorer</h2>
    {objects.length ? <ul>{objects.filter((object) => object.parentId === null).map((object) => branch(object, 0))}</ul>
      : <p>Aucun objet simulé à afficher.</p>}
  </section>
}
