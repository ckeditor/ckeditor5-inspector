/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

export const SET_VIEWLIBRARY_CURRENT_NODE = 'SET_VIEWLIBRARY_CURRENT_NODE';
export const SET_VIEWLIBRARY_FILTER = 'SET_VIEWLIBRARY_FILTER';
export const UPDATE_VIEWLIBRARY_STATE = 'UPDATE_VIEWLIBRARY_STATE';

export function setViewLibraryCurrentNode( currentNodeName ) {
	return { type: SET_VIEWLIBRARY_CURRENT_NODE, currentNodeName };
}

export function setViewLibraryFilter( filter ) {
	return { type: SET_VIEWLIBRARY_FILTER, filter };
}

export function updateViewLibraryState() {
	return { type: UPDATE_VIEWLIBRARY_STATE };
}
