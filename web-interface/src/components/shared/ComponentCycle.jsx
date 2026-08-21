import React, {useState} from "react";

export default function ComponentCycle({components}) {

  const [shownComponent, setShownComponent] = useState(components ? components[0] : null);

  const showComponent = (e, component) => {
    e.preventDefault();
    setShownComponent(component);
  }

  return (
      <div className="fi-row">
        <div className="fi-col-2">
          <div className="fi-list">
          {components.map((component, i) => {
            return (
                <a key={i} href="#"  className={"fi-list-item " + (shownComponent.name === component.name ? "active" : null)} onClick={(e) => showComponent(e, component)}>
                  {component.name}
                </a>
            )
          })}
          </div>
        </div>
        <div className="fi-col-10">
          {shownComponent.element}
        </div>
      </div>
  )


}