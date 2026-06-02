/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import React, { Component } from 'react';
import { Rnd } from 'react-rnd';
import { connect } from 'react-redux';
import {
	toggleIsCollapsed,
	setHeight,
	setEditors,
	setCurrentEditorName,
	setActiveTab
} from './data/actions';

import Tabs from './components/tabs';
import Select from './components/select';
import Button from './components/button';

import ModelPane from './model/pane';
import ViewPane from './view/pane';
import CommandsPane from './commands/pane';
import SchemaPane from './schema/pane';
import ViewLibraryPane from './viewlibrary/pane';

import EditorQuickActions from './editorquickactions';
import ArrowDownIcon from './assets/img/arrow-down.svg';
import { HostContext } from './hostcontext';

import './ckeditorinspectorui.css';

const INSPECTOR_MIN_HEIGHT = '100';
const INSPECTOR_COLLAPSED_HEIGHT = 30;
const INSPECTOR_STYLES = {
	position: 'fixed',
	bottom: '0',
	left: '0',
	right: '0',
	top: 'auto'
};

class CKEditorInspectorUI extends Component {
	static contextType = HostContext;

	constructor( props ) {
		super( props );

		this.handleInspectorResize = this.handleInspectorResize.bind( this );
	}

	componentDidMount() {
		updateBodyHeight( this.context.document, this.props.height );
		this.context.document.body.style.setProperty(
			'--ck-inspector-collapsed-height', `${ INSPECTOR_COLLAPSED_HEIGHT }px`
		);
	}

	handleInspectorResize( evt, direction, ref ) {
		const height = ref.style.height;

		this.props.setHeight( height );
		updateBodyHeight( this.context.document, height );
	}

	componentDidMount() {
		this._ensureValidActiveTab();
	}

	componentDidUpdate() {
		this._ensureValidActiveTab();
	}

	// If the view library tab was active (e.g. restored from the last session) but the current editor
	// does not provide one, fall back to the default tab so the inspector does not show a blank panel.
	_ensureValidActiveTab() {
		if ( !this.props.isViewLibraryAvailable && this.props.activeTab === 'View library' ) {
			this.props.setActiveTab( 'Model' );
		}
	}

	render() {
		const hostBody = this.context.document.body;

		if ( this.props.isCollapsed ) {
			hostBody.classList.remove( 'ck-inspector-body-expanded' );
			hostBody.classList.add( 'ck-inspector-body-collapsed' );
		} else {
			hostBody.classList.remove( 'ck-inspector-body-collapsed' );
			hostBody.classList.add( 'ck-inspector-body-expanded' );
		}

		return <Rnd
			bounds='window'
			enableResizing={{ top: !this.props.isCollapsed }}
			disableDragging={true}
			minHeight={INSPECTOR_MIN_HEIGHT}
			maxHeight="100%"
			style={INSPECTOR_STYLES}
			className={[
				'ck-inspector',
				this.props.isCollapsed ? 'ck-inspector_collapsed' : ''
			].join( ' ' )}
			position={{ x: 0, y: '100%' }}
			size={{
				width: '100%',
				height: this.props.isCollapsed ? INSPECTOR_COLLAPSED_HEIGHT : this.props.height
			}}
			onResizeStop={this.handleInspectorResize}>
			<Tabs
				onTabChange={this.props.setActiveTab}
				contentBefore={<DocsButton key="docs" />}
				activeTab={this.props.activeTab}
				contentAfter={[
					<EditorInstanceSelector key="selector" />,
					<span className="ck-inspector-separator" key="separator-a"></span>,
					<EditorQuickActions key="quick-actions" />,
					<span className="ck-inspector-separator" key="separator-b"></span>,
					<ToggleButton key="inspector-toggle" />
				]}
			>
				{[
					<ModelPane label="Model" key="model" />,
					<ViewPane label="View" key="view" />,
					<CommandsPane label="Commands" key="commands" />,
					<SchemaPane label="Schema" key="schema" />,

					// The view library is available only in editor builds with the CK_DEBUG_VIEWLIBRARY flag.
					// When it's missing, hide the tab entirely.
					this.props.isViewLibraryAvailable ? <ViewLibraryPane label="View library" key="view-library" /> : null
				].filter( Boolean )}
			</Tabs>
		</Rnd>;
	}

	componentWillUnmount() {
		const hostBody = this.context.document.body;

		hostBody.classList.remove( 'ck-inspector-body-expanded' );
		hostBody.classList.remove( 'ck-inspector-body-collapsed' );
	}
}

const mapStateToProps = ( { editors, currentEditorName, ui: { isCollapsed, height, activeTab } } ) => {
	const editor = editors.get( currentEditorName );

	return {
		isCollapsed,
		height,
		editors,
		currentEditorName,
		activeTab,
		isViewLibraryAvailable: !!( editor && editor.ui.viewLibrary )
	};
};

const mapDispatchToProps = { toggleIsCollapsed, setHeight, setEditors, setCurrentEditorName, setActiveTab };

export default connect( mapStateToProps, mapDispatchToProps )( CKEditorInspectorUI );

export class DocsButton extends Component {
	render() {
		return <a className="ck-inspector-navbox__navigation__logo"
			title="Go to the documentation"
			href="https://ckeditor.com/docs/ckeditor5/latest/"
			target="_blank"
			rel="noopener noreferrer">CKEditor documentation</a>;
	}
}

class ToggleButtonVisual extends Component {
	static contextType = HostContext;

	constructor( props ) {
		super( props );

		this.handleShortcut = this.handleShortcut.bind( this );
	}

	render() {
		return <Button
			text="Toggle inspector"
			icon={<ArrowDownIcon />}
			onClick={this.props.toggleIsCollapsed}
			title="Toggle inspector (Alt+F12)"
			className={[
				'ck-inspector-navbox__navigation__toggle',
				this.props.isCollapsed ? ' ck-inspector-navbox__navigation__toggle_up' : ''
			].join( ' ' )}
		/>;
	}

	componentDidMount() {
		this.context.window.addEventListener( 'keydown', this.handleShortcut );
	}

	componentWillUnmount() {
		this.context.window.removeEventListener( 'keydown', this.handleShortcut );
	}

	handleShortcut( event ) {
		if ( isToggleShortcut( event ) ) {
			this.props.toggleIsCollapsed();
		}
	}
}

export const ToggleButton = connect( ( { ui: { isCollapsed } } ) => {
	return { isCollapsed };
}, { toggleIsCollapsed } )( ToggleButtonVisual );

export class EditorInstanceSelectorVisual extends Component {
	render() {
		return <div className="ck-inspector-editor-selector" key="editor-selector">
			{this.props.currentEditorName ? <Select
				id="inspector-editor-selector"
				label="Instance"
				value={this.props.currentEditorName}
				options={[ ...this.props.editors ].map( ( [ editorName ] ) => editorName ) }
				onChange={evt => this.props.setCurrentEditorName( evt.target.value )}
			/> : ''}
		</div>;
	}
}

export const EditorInstanceSelector = connect(
	( { currentEditorName, editors } ) => ( { currentEditorName, editors } ),
	{ setCurrentEditorName }
)( EditorInstanceSelectorVisual );

function updateBodyHeight( hostDocument, height ) {
	hostDocument.body.style.setProperty( '--ck-inspector-height', height );
}

function isToggleShortcut( event ) {
	return event.altKey && !event.shiftKey && !event.ctrlKey && event.key === 'F12';
}
