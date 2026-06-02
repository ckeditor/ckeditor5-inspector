/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

export default class EditorListener {
	constructor( config ) {
		this._config = config;
	}

	startListening( currentEditor ) {
		currentEditor.model.document.on( 'change', this._config.onModelChange );
		currentEditor.editing.view.on( 'render', this._config.onViewRender );
		currentEditor.on( 'change:isReadOnly', this._config.onReadOnlyChange );

		// `editor.ui.viewLibrary` is available only in builds with the CK_DEBUG_VIEWLIBRARY flag.
		if ( currentEditor.ui.viewLibrary ) {
			currentEditor.ui.viewLibrary.on( 'add', this._config.onViewLibraryChange );
			currentEditor.ui.viewLibrary.on( 'remove', this._config.onViewLibraryChange );
		}
	}

	stopListening( currentEditor ) {
		currentEditor.model.document.off( 'change', this._config.onModelChange );
		currentEditor.editing.view.off( 'render', this._config.onViewRender );
		currentEditor.off( 'change:isReadOnly', this._config.onReadOnlyChange );

		if ( currentEditor.ui.viewLibrary ) {
			currentEditor.ui.viewLibrary.off( 'add', this._config.onViewLibraryChange );
			currentEditor.ui.viewLibrary.off( 'remove', this._config.onViewLibraryChange );
		}
	}
}

export function getCurrentEditor( globalState ) {
	return globalState.editors.get( globalState.currentEditorName );
}
