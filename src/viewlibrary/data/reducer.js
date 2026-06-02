/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import {
	SET_VIEWLIBRARY_CURRENT_NODE,
	SET_VIEWLIBRARY_FILTER,
	UPDATE_VIEWLIBRARY_STATE
} from './actions';

import {
	SET_EDITORS,
	SET_CURRENT_EDITOR_NAME,
	SET_ACTIVE_INSPECTOR_TAB
} from '../../data/actions';

import {
	getViewLibraryTreeDefinition,
	getViewLibraryItemDefinition
} from './utils';

export default function viewLibraryReducer( globalState, viewLibraryState, action ) {
	// Performance optimization: don't create the view library state unless necessary.
	if ( globalState.ui.activeTab !== 'View library' ) {
		return viewLibraryState;
	}

	if ( !viewLibraryState ) {
		return getBlankViewLibraryState( globalState, viewLibraryState );
	}

	switch ( action.type ) {
		case SET_VIEWLIBRARY_CURRENT_NODE:
			return {
				...viewLibraryState,

				currentNodeDefinition: getViewLibraryItemDefinition( globalState, action.currentNodeName ),
				currentNodeName: action.currentNodeName
			};

		case SET_VIEWLIBRARY_FILTER: {
			const newViewLibraryState = {
				...viewLibraryState,

				filter: action.filter
			};

			newViewLibraryState.treeDefinition = getViewLibraryTreeDefinition( globalState, newViewLibraryState );

			return newViewLibraryState;
		}

		// * SET_ACTIVE_INSPECTOR_TAB – Because of the performance optimization at the beginning, update the state
		// if we're back in the view library tab.
		// * UPDATE_VIEWLIBRARY_STATE – An action called by the editorEventObserver for the view render.
		case SET_ACTIVE_INSPECTOR_TAB:
		case UPDATE_VIEWLIBRARY_STATE:
			return {
				...viewLibraryState,

				currentNodeDefinition: getViewLibraryItemDefinition( globalState, viewLibraryState.currentNodeName ),
				treeDefinition: getViewLibraryTreeDefinition( globalState, viewLibraryState )
			};

		// Actions related to the external state.
		case SET_EDITORS:
		case SET_CURRENT_EDITOR_NAME:
			return getBlankViewLibraryState( globalState, viewLibraryState );

		default:
			return viewLibraryState;
	}
}

function getBlankViewLibraryState( globalState, viewLibraryState = {} ) {
	return {
		...viewLibraryState,

		filter: viewLibraryState.filter || '',
		currentNodeName: null,
		currentNodeDefinition: null,
		treeDefinition: getViewLibraryTreeDefinition( globalState, viewLibraryState )
	};
}
