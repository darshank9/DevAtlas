import React, { useState } from 'react';
import '../../styling/CSSGrid.css';

const GridRelationships = () => {
  const [activeSection, setActiveSection] = useState('flexbox');
  
  return (
    <div className="grid-relationships">
      <header className="relationships-header">
        <h1>CSS Grid & Other Layout Methods</h1>
        <p>Understanding how Grid interacts with Flexbox, positioning, and other CSS features</p>
      </header>
      
      <nav className="section-nav">
        <button 
          className={activeSection === 'flexbox' ? 'active' : ''}
          onClick={() => setActiveSection('flexbox')}
        >
          Grid vs Flexbox
        </button>
        <button 
          className={activeSection === 'alignment' ? 'active' : ''}
          onClick={() => setActiveSection('alignment')}
        >
          Box Alignment
        </button>
        <button 
          className={activeSection === 'responsive' ? 'active' : ''}
          onClick={() => setActiveSection('responsive')}
        >
          Responsive Tracks
        </button>
        <button 
          className={activeSection === 'positioning' ? 'active' : ''}
          onClick={() => setActiveSection('positioning')}
        >
          Positioning
        </button>
        <button 
          className={activeSection === 'display' ? 'active' : ''}
          onClick={() => setActiveSection('display')}
        >
          display: contents
        </button>
      </nav>
      
      <main className="content-container">
        {activeSection === 'flexbox' && <FlexboxComparison />}
        {activeSection === 'alignment' && <BoxAlignment />}
        {activeSection === 'responsive' && <ResponsiveTracks />}
        {activeSection === 'positioning' && <Positioning />}
        {activeSection === 'display' && <DisplayContents />}
      </main>
      
      <footer className="relationships-footer">
        <p>CSS Grid Layout System | Interactive Demonstration</p>
      </footer>
    </div>
  );
};

// Flexbox Comparison Component
const FlexboxComparison = () => {
  return (
    <div className="section-content">
      <h2>Grid vs. Flexbox: Understanding the Core Differences</h2>
      
      <div className="explanation">
        <p>
          The fundamental difference between CSS Grid Layout and CSS Flexbox Layout is that 
          <strong> Flexbox was designed for layout in one dimension</strong> (either a row or a column), 
          while <strong>Grid was designed for two-dimensional layout</strong> (rows and columns simultaneously).
        </p>
        
        <div className="key-points">
          <div className="point">
            <h3>One-dimensional Layout (Flexbox)</h3>
            <p>
              Flexbox excels at distributing space along a single axis. When items wrap to a new line, 
              each line becomes an independent flex container. Items in one line don't align with items 
              in other lines.
            </p>
          </div>
          <div className="point">
            <h3>Two-dimensional Layout (Grid)</h3>
            <p>
              Grid allows explicit control over both rows and columns. Items align in both directions, 
              creating a strict grid structure. This is ideal when you need precise control over both axes.
            </p>
          </div>
        </div>
        
        <div className="decision-guide">
          <h3>When to Use Which?</h3>
          <ul>
            <li><strong>Use Flexbox</strong> when you only need to control layout by row OR column</li>
            <li><strong>Use Grid</strong> when you need to control layout by row AND column simultaneously</li>
          </ul>
        </div>
      </div>
      
      <div className="visual-comparison">
        <div className="comparison-group">
          <h3>Flexbox Layout Example</h3>
          <div className="flexbox-demo">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex-item">Item {i+1}</div>
            ))}
          </div>
          <div className="code-block">
            <code>{`.container {
  display: flex;
  flex-wrap: wrap;
  width: 500px;
}

.container > div {
  flex: 1 1 150px;
}`}</code>
          </div>
        </div>
        
        <div className="comparison-group">
          <h3>Grid Layout Example</h3>
          <div className="grid-demo">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="grid-item">Item {i+1}</div>
            ))}
          </div>
          <div className="code-block">
            <code>{`.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}`}</code>
          </div>
        </div>
      </div>
      
      <div className="content-out-vs-layout-in">
        <h3>Content Out vs Layout In</h3>
        <div className="concept-explain">
          <div>
            <h4>Flexbox: Content Out</h4>
            <p>
              Flexbox works from the content out. It distributes space based on content size. 
              Ideal when you have items to space evenly in a container, letting content size 
              determine the layout.
            </p>
          </div>
          <div>
            <h4>Grid: Layout In</h4>
            <p>
              Grid works from the layout in. You create a grid structure first, then place items 
              into it. Provides more control over the overall layout regardless of content size.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Box Alignment Component
const BoxAlignment = () => {
  return (
    <div className="section-content">
      <h2>Box Alignment in Grid and Flexbox</h2>
      
      <div className="explanation">
        <p>
          Most grid alignment features were originally defined in the CSS Flexible Box Layout. 
          These properties are now defined in the CSS Box Alignment Module and are used in multiple 
          layout modes, including Grid Layout.
        </p>
        
        <div className="key-points">
          <div className="point">
            <h3>Alignment Properties</h3>
            <ul>
              <li><code>align-items</code>: Aligns items along the block (vertical) axis</li>
              <li><code>justify-items</code>: Aligns items along the inline (horizontal) axis</li>
              <li><code>align-self</code>: Overrides alignment for individual items</li>
              <li><code>justify-self</code>: Overrides justification for individual items</li>
            </ul>
          </div>
          <div className="point">
            <h3>Common Values</h3>
            <ul>
              <li><code>start</code> / <code>flex-start</code></li>
              <li><code>end</code> / <code>flex-end</code></li>
              <li><code>center</code></li>
              <li><code>stretch</code></li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="alignment-demos">
        <div className="alignment-group">
          <h3>Flexbox Alignment Example</h3>
          <div className="flex-alignment">
            <div className="flex-align-item align-stretch">Stretch</div>
            <div className="flex-align-item align-start">Flex Start</div>
            <div className="flex-align-item align-end">Flex End</div>
          </div>
          <div className="code-block">
            <code>{`.container {
  display: flex;
  align-items: flex-end;
  min-height: 200px;
}

.box1 {
  align-self: stretch;
}

.box2 {
  align-self: flex-start;
}`}</code>
          </div>
        </div>
        
        <div className="alignment-group">
          <h3>Grid Alignment Example</h3>
          <div className="grid-alignment">
            <div className="grid-align-item align-stretch">Stretch</div>
            <div className="grid-align-item align-start">Start</div>
            <div className="grid-align-item align-end">End</div>
          </div>
          <div className="code-block">
            <code>{`.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: end;
  grid-auto-rows: 200px;
}

.box1 {
  align-self: stretch;
}

.box2 {
  align-self: start;
}`}</code>
          </div>
        </div>
      </div>
      
      <div className="alignment-concepts">
        <div className="concept">
          <h3>Alignment Context</h3>
          <p>
            In Grid layout, alignment properties align items within their grid area (which could be 
            a single cell or multiple cells). In Flexbox, alignment is within the flex line.
          </p>
        </div>
        <div className="concept">
          <h3>Consistent Syntax</h3>
          <p>
            The Box Alignment Module provides consistent alignment syntax across different layout 
            methods, making it easier to apply the same alignment concepts to both Grid and Flexbox.
          </p>
        </div>
      </div>
    </div>
  );
};

// Responsive Tracks Component
const ResponsiveTracks = () => {
  return (
    <div className="section-content">
      <h2>Responsive Grid Tracks</h2>
      
      <div className="explanation">
        <p>
          Grid provides powerful tools for creating responsive layouts without media queries. 
          Using the <code>auto-fill</code>, <code>auto-fit</code>, and <code>minmax()</code> functions, 
          you can create grids that adapt to different container sizes.
        </p>
        
        <div className="key-points">
          <div className="point">
            <h3>Flexible Track Sizing</h3>
            <p>
              The <code>fr</code> unit allows you to create flexible grid tracks that distribute 
              available space proportionally. Combined with <code>minmax()</code>, you can create 
              tracks that have a minimum size but can grow to fill available space.
            </p>
          </div>
          <div className="point">
            <h3>Auto Placement</h3>
            <p>
              <code>auto-fill</code> and <code>auto-fit</code> allow the grid to create as many 
              tracks as will fit in the container. <code>auto-fill</code> keeps empty tracks, 
              while <code>auto-fit</code> collapses them.
            </p>
          </div>
        </div>
      </div>
      
      <div className="responsive-demos">
        <div className="demo-group">
          <h3>Fixed Size Tracks with auto-fill</h3>
          <div className="autofill-demo">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="track-item">Item {i+1}</div>
            ))}
          </div>
          <div className="code-block">
            <code>{`grid-template-columns: repeat(auto-fill, 200px);`}</code>
          </div>
          <p>
            Creates as many 200px columns as will fit in the container. Empty tracks remain.
          </p>
        </div>
        
        <div className="demo-group">
          <h3>Flexible Tracks with auto-fit and minmax()</h3>
          <div className="autofit-demo">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="track-item">Item {i+1}</div>
            ))}
          </div>
          <div className="code-block">
            <code>{`grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));`}</code>
          </div>
          <p>
            Creates columns that are at least 200px but can grow to fill space. Empty tracks collapse.
          </p>
        </div>
      </div>
      
      <div className="fr-unit-explanation">
        <h3>The fr Unit vs Flexbox Flexibility</h3>
        <p>
          The <code>fr</code> unit combined with <code>minmax()</code> provides similar flexibility 
          to Flexbox's wrapping behavior, but with the added benefit of maintaining a strict grid 
          structure. Items align in both rows and columns, unlike Flexbox where wrapped items create 
          independent lines.
        </p>
        
        <div className="comparison">
          <div className="comparison-item">
            <h4>Flexbox Responsive Behavior</h4>
            <ul>
              <li>Items wrap to new lines when space is insufficient</li>
              <li>Each line is independent - items don't align across lines</li>
              <li>Space distribution happens per line</li>
            </ul>
          </div>
          <div className="comparison-item">
            <h4>Grid Responsive Behavior</h4>
            <ul>
              <li>Grid maintains strict row and column alignment</li>
              <li>Tracks grow and shrink as a unified system</li>
              <li>Can define minimum and maximum track sizes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// Positioning Component
const Positioning = () => {
  return (
    <div className="section-content">
      <h2>Grid and Absolute Positioning</h2>
      
      <div className="explanation">
        <p>
          Grid interacts with absolutely positioned elements in specific ways. Understanding this 
          relationship is important when you need to position items within a grid context.
        </p>
        
        <div className="key-points">
          <div className="point">
            <h3>Grid Container as Containing Block</h3>
            <p>
              When a grid container has <code>position: relative</code>, it becomes the containing 
              block for absolutely positioned child elements. The positioned item is placed relative 
              to the grid container.
            </p>
          </div>
          <div className="point">
            <h3>Positioning Within Grid Areas</h3>
            <p>
              If a grid item has <code>position: relative</code>, it becomes the containing block 
              for absolutely positioned elements within it. This allows precise positioning within 
              specific grid areas.
            </p>
          </div>
        </div>
      </div>
      
      <div className="positioning-demos">
        <div className="demo-group">
          <h3>Grid Container as Containing Block</h3>
          <div className="container-positioning">
            <div className="grid-item">One</div>
            <div className="grid-item">Two</div>
            <div className="positioned-item">
              Absolutely Positioned
              <div className="position-marker">top: 40px; left: 40px;</div>
            </div>
            <div className="grid-item">Four</div>
          </div>
          <div className="code-block">
            <code>{`.grid-container {
  display: grid;
  position: relative; /* Creates containing block */
}

.positioned-item {
  position: absolute;
  top: 40px;
  left: 40px;
  grid-column: 2 / 4;
  grid-row: 1 / 3;
}`}</code>
          </div>
          <p>
            The absolutely positioned item is placed relative to the grid container and occupies 
            the specified grid area.
          </p>
        </div>
        
        <div className="demo-group">
          <h3>Positioning Within Grid Areas</h3>
          <div className="area-positioning">
            <div className="grid-area">
              Grid Area
              <div className="nested-positioned">
                Positioned in Area
                <div className="position-marker">top: 20px; right: 20px;</div>
              </div>
            </div>
          </div>
          <div className="code-block">
            <code>{`.grid-area {
  position: relative; /* Creates containing block */
}

.nested-positioned {
  position: absolute;
  top: 20px;
  right: 20px;
}`}</code>
          </div>
          <p>
            The nested element is positioned relative to its parent grid area.
          </p>
        </div>
      </div>
      
      <div className="positioning-concepts">
        <h3>Key Considerations</h3>
        <ul>
          <li>
            <strong>Out of Flow:</strong> Absolutely positioned grid items are taken out of the normal flow. 
            They don't affect the placement of other grid items.
          </li>
          <li>
            <strong>Grid Placement:</strong> You can place positioned items using grid line numbers or names, 
            just like regular grid items.
          </li>
          <li>
            <strong>Z-index:</strong> Positioned items participate in z-index stacking context. You can layer 
            positioned items over regular grid items.
          </li>
          <li>
            <strong>Sizing:</strong> Positioned items don't contribute to track sizing unless they're part of 
            the grid layout.
          </li>
        </ul>
      </div>
    </div>
  );
};

// Display Contents Component
const DisplayContents = () => {
  return (
    <div className="section-content">
      <h2>The <code>display: contents</code> Behavior</h2>
      
      <div className="explanation">
        <p>
          The <code>display: contents</code> property causes an element's box to disappear, making its 
          children appear as if they are direct children of the element's parent. This can be useful 
          when working with grid layouts.
        </p>
        
        <div className="key-points">
          <div className="point">
            <h3>How It Works</h3>
            <p>
              When applied to a grid item, <code>display: contents</code> removes the item's box. 
              Its children become grid items themselves, participating directly in the grid layout.
            </p>
          </div>
          <div className="point">
            <h3>Use Cases</h3>
            <p>
              This is particularly useful for semantic HTML structures where you need to maintain 
              a certain element hierarchy for accessibility or SEO, but want the children to participate 
              directly in the grid layout.
            </p>
          </div>
        </div>
      </div>
      
      <div className="display-demos">
        <div className="demo-group">
          <h3>Without display: contents</h3>
          <div className="normal-display">
            <div className="parent-item">
              Parent Item
              <div className="nested-item">Nested A</div>
              <div className="nested-item">Nested B</div>
              <div className="nested-item">Nested C</div>
            </div>
            <div className="sibling-item">Sibling One</div>
            <div className="sibling-item">Sibling Two</div>
          </div>
          <div className="code-block">
            <code>{`.parent-item {
  grid-column: 1 / 4;
}`}</code>
          </div>
          <p>
            Nested items are contained within the parent and don't participate in grid layout.
          </p>
        </div>
        
        <div className="demo-group">
          <h3>With display: contents</h3>
          <div className="contents-display">
            <div className="parent-item contents">
              Parent Item (display: contents)
              <div className="nested-item">Nested A</div>
              <div className="nested-item">Nested B</div>
              <div className="nested-item">Nested C</div>
            </div>
            <div className="sibling-item">Sibling One</div>
            <div className="sibling-item">Sibling Two</div>
          </div>
          <div className="code-block">
            <code>{`.parent-item.contents {
  display: contents;
}`}</code>
          </div>
          <p>
            The parent item's box disappears, and its children become grid items.
          </p>
        </div>
      </div>
      
      <div className="contents-concepts">
        <h3>Important Considerations</h3>
        <ul>
          <li>
            <strong>Semantic Structure:</strong> Allows maintaining semantic HTML structure while 
            having children participate in grid layout.
          </li>
          <li>
            <strong>Visual Effects:</strong> The element with <code>display: contents</code> doesn't 
            render its own box (background, border, padding, etc.).
          </li>
          <li>
            <strong>Accessibility:</strong> The element still exists in the accessibility tree, 
            so it maintains its semantic meaning.
          </li>
          <li>
            <strong>Browser Support:</strong> Well-supported in modern browsers, but test carefully 
            if supporting older browsers.
          </li>
          <li>
            <strong>Not Just for Grid:</strong> This property works with other layout methods like 
            Flexbox as well.
          </li>
        </ul>
        
        <div className="warning">
          <h4>When to Avoid</h4>
          <p>
            Avoid using <code>display: contents</code> on elements that provide important structural 
            or semantic meaning that would be lost if their box disappeared. Also be cautious with 
            form elements and interactive elements where the box is important for functionality.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GridRelationships;