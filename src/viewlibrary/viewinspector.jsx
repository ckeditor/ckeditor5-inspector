/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import React, { Component } from 'react';
import { connect } from 'react-redux';

import Button from '../components/button';
import Pane from '../components/pane';
import ObjectInspector from '../components/objectinspector';

import Logger from '../logger';

import ConsoleIcon from '../assets/img/console.svg';

import './viewinspector.css';

class ViewLibraryInspector extends Component {
	constructor( props ) {
		super( props );

		this.handleViewLogButtonClick = this.handleViewLogButtonClick.bind( this );
		this.handleStackLogButtonClick = this.handleStackLogButtonClick.bind( this );
	}

	handleViewLogButtonClick() {
		Logger.log( this.props.currentNodeDefinition.view );
	}

	handleStackLogButtonClick() {
		// Logging the raw stack lets DevTools linkify the frames so they open in the Sources panel.
		Logger.log( this.props.currentNodeDefinition.stack );
	}

	render() {
		const definition = this.props.currentNodeDefinition;

		if ( !definition ) {
			return <Pane isEmpty="true">
				<p>Select a view to inspect</p>
			</Pane>;
		}

		return <ObjectInspector
			header={[
				<span key="link">
					<a href={definition.url} target="_blank" rel="noopener noreferrer">
						<b>{definition.type}</b>
					</a>
					:{definition.element}
				</span>,
				<Button
					key="log"
					icon={<ConsoleIcon />}
					text="Log in console"
					onClick={this.handleViewLogButtonClick}
				/>
			]}
			lists={[
				definition.stack ?
					{
						name: 'Creation stack',
						className: 'ck-inspector-view-library-stack__header',
						itemDefinitions: {},
						buttons: [
							{
								icon: <ConsoleIcon />,
								text: 'Log creation stack in console',
								onClick: this.handleStackLogButtonClick
							}
						]
					} :
					null,
				{
					name: 'Properties',
					url: definition.url,
					itemDefinitions: definition.properties,
					presentation: {
						expandCollapsibles: true
					}
				}
			].filter( Boolean )}
		/>;
	}
}

const mapStateToProps = ( { viewLibrary: { currentNodeName, currentNodeDefinition } } ) => {
	return { currentNodeName, currentNodeDefinition };
};

export default connect( mapStateToProps, {} )( ViewLibraryInspector );
