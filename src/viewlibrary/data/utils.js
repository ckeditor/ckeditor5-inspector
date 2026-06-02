/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import {
	stringify,
	stringifyPropertyList
} from '../../components/utils';

const VIEW_API_URL = 'https://ckeditor.com/docs/ckeditor5/latest/api/module_ui_view-View.html';

// Views have no inherent name, so assign each one a stable id used for tree selection.
// A WeakMap keeps the ids stable across refreshes without retaining destroyed views.
const viewIds = new WeakMap();
let nextViewId = 0;

function getViewId( view ) {
	if ( !viewIds.has( view ) ) {
		viewIds.set( view, `view-${ nextViewId++ }` );
	}

	return viewIds.get( view );
}

// `editor.ui.viewLibrary` is available only in editor builds with the CK_DEBUG_VIEWLIBRARY flag.
function getViews( editor ) {
	return editor.ui.viewLibrary ? editor.ui.viewLibrary.views : [];
}

function getElementTagName( view ) {
	return view.element ? `<${ view.element.tagName.toLowerCase() }>` : null;
}

function getElementClasses( view ) {
	return view.element ? Array.from( view.element.classList ) : [];
}

// Returns the view's SVG icon source, if any. ButtonView (and similar) exposes it
// as `icon`, IconView as `content`. Falls back to the element when it is itself an icon.
function getViewIcon( view ) {
	if ( typeof view.icon === 'string' && view.icon.includes( '<svg' ) ) {
		return view.icon;
	}

	if ( typeof view.content === 'string' && view.content.includes( '<svg' ) ) {
		return view.content;
	}

	if ( view.element && view.element.tagName === 'svg' ) {
		return view.element.outerHTML;
	}

	return null;
}

// Matches a view against the filter query by its JS class name or any of its CSS classes.
function viewMatchesFilter( view, filter ) {
	if ( !filter ) {
		return true;
	}

	if ( view.constructor.name.toLowerCase().includes( filter ) ) {
		return true;
	}

	if ( typeof view.label === 'string' && view.label.toLowerCase().includes( filter ) ) {
		return true;
	}

	return getElementClasses( view ).some( className => className.toLowerCase().includes( filter ) );
}

export function getViewLibraryTreeDefinition( { editors, currentEditorName }, viewLibraryState = {} ) {
	const editor = editors.get( currentEditorName );

	if ( !editor ) {
		return [];
	}

	const filter = ( viewLibraryState.filter || '' ).trim().toLowerCase();

	return getViews( editor ).filter( view => viewMatchesFilter( view, filter ) ).map( view => {
		const attributes = [];

		if ( view.label ) {
			attributes.push( [ 'label', view.label ] );
		}

		return {
			name: view.constructor.name,
			type: 'element',
			children: [],
			node: getViewId( view ),
			attributes,

			presentation: {
				isEmpty: true,
				cssClass: [
					'ck-inspector-tree-node_tagless',
					view.isRendered ? '' : 'ck-inspector-tree-node_disabled'
				].join( ' ' )
			}
		};
	} );
}

export function getViewLibraryItemDefinition( { editors, currentEditorName }, currentNodeName ) {
	if ( !currentNodeName ) {
		return null;
	}

	const editor = editors.get( currentEditorName );

	if ( !editor ) {
		return null;
	}

	const view = getViews( editor ).find( view => getViewId( view ) === currentNodeName );

	if ( !view ) {
		return null;
	}

	const classes = getElementClasses( view );

	const properties = stringifyPropertyList( {
		className: {
			value: view.constructor.name
		},
		label: {
			value: view.label
		},
		isRendered: {
			value: view.isRendered
		}
	} );

	// List each CSS class in a separate row for readability.
	properties.classes = {
		value: classes.length,
		subProperties: stringifyPropertyList(
			Object.fromEntries( classes.map( ( className, index ) => [ index, { value: className } ] ) )
		)
	};

	// Show the actual rendered DOM element markup rather than just its tag name.
	properties.element = {
		value: view.element ? view.element.outerHTML : 'undefined'
	};

	return {
		type: view.constructor.name,
		url: VIEW_API_URL,
		element: getElementTagName( view ) ? stringify( getElementTagName( view ), false ) : 'undefined',
		// A raw SVG string when the view exposes one (e.g. ButtonView, IconView).
		icon: getViewIcon( view ),
		properties,
		view
	};
}
