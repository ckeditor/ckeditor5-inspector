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

// Matches a navigable source location (e.g. http://host/file.js:12:5) inside a stack frame line.
const SOURCE_LOCATION_REGEXP = /(https?|file):\/\/[^\s)]+?:\d+:\d+/;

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

		return <div className="ck-inspector-view-library-inspector">
			<ObjectInspector
				header={[
					<span key="link">
						<a href={definition.url} target="_blank" rel="noopener noreferrer">
							<b>{definition.type}</b>
						</a>
						:{definition.element}
					</span>,
					definition.icon ?
						<span
							key="icon"
							className="ck-inspector-view-library-icon"
							dangerouslySetInnerHTML={{ __html: definition.icon }}
						/> :
						null,
					<Button
						key="log"
						icon={<ConsoleIcon />}
						text="Log in console"
						onClick={this.handleViewLogButtonClick}
					/>
				]}
				lists={[
					{
						name: 'Properties',
						url: definition.url,
						itemDefinitions: definition.properties,
						presentation: {
							expandCollapsibles: true
						}
					}
				]}
			/>
			{definition.stack ? this.renderStack( definition.stack ) : null}
		</div>;
	}

	renderStack( stack ) {
		const frames = stack
			.split( '\n' )
			.map( line => line.trim() )
			.filter( line => line.startsWith( 'at ' ) );

		return <div className="ck-inspector-view-library-stack">
			<hr />
			<h3>
				<span className="ck-inspector-view-library-stack__title">Creation stack</span>
				<Button
					icon={<ConsoleIcon />}
					text="Log stack in console"
					onClick={this.handleStackLogButtonClick}
				/>
			</h3>
			<ol className="ck-inspector-view-library-stack__frames ck-inspector-code">
				{frames.map( ( frame, index ) => <li key={index}>{renderFrame( frame )}</li> )}
			</ol>
		</div>;
	}
}

// Renders a single stack frame, turning a navigable source location into a link
// that opens the source in a new tab. Non-navigable frames render as plain text.
function renderFrame( frame ) {
	const match = frame.match( SOURCE_LOCATION_REGEXP );

	if ( !match ) {
		return frame;
	}

	const location = match[ 0 ];
	const before = frame.slice( 0, match.index );
	const after = frame.slice( match.index + location.length );

	return [
		before,
		<a key="location" href={location} target="_blank" rel="noopener noreferrer">{location}</a>,
		after
	];
}

const mapStateToProps = ( { viewLibrary: { currentNodeName, currentNodeDefinition } } ) => {
	return { currentNodeName, currentNodeDefinition };
};

export default connect( mapStateToProps, {} )( ViewLibraryInspector );
