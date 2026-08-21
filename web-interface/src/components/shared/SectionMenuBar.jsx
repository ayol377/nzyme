import React, {useContext} from 'react';
import {userHasPermission} from "../../util/Tools";
import {UserContext} from "../../App";

export default function SectionMenuBar({items, activeRoute}) {

  const user = useContext(UserContext);

  return (
      <ul className="nav fi-tabs-nav section-menu-bar">
        {items.map((item, i) => {
          if (item.with_permission && !userHasPermission(user, item.with_permission)) {
            return null;
          }

          return (
              <li key={i} className="fi-nav-item">
                <a className={"fi-tab-link " + (item.href === activeRoute ? "active" : "")} href={item.href}>
                  {item.name}
                </a>
              </li>
          )
        })}
      </ul>
  )

}