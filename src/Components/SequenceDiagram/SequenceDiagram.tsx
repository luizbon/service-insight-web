import React, { useEffect, useState, useRef } from "react";
import ServiceControl from "../../Utils/ServiceControl";
import ModelCreator from "./ModelCreator";
import { Background, Controls, ReactFlow } from "@xyflow/react";
import '@xyflow/react/dist/style.css';

interface SequenceDiagramProps {
    connection: any;
    message: any;
}

const initialNodes = [
    { id: '1', position: { x: 0, y: 0 }, data: { label: '1' } },
    { id: '2', position: { x: 0, y: 100 }, data: { label: '2' } },
];
const initialEdges = [{ id: 'e1-2', source: '1', target: '2' }];

const SequenceDiagram: React.FC<SequenceDiagramProps> = ({ connection, message }) => {
    const [messages, setMessages] = useState<any[]>([]);
    const [nodes, setNodes] = useState<any[]>([]);

    useEffect(() => {
        if (!connection || !message?.conversation_id) {
            return;
        }
        const conversationId = message.conversation_id;
        const serviceControl = new ServiceControl(connection);
        serviceControl.getConversationById(conversationId)
            .then(messages => {
                setMessages(messages);
            })
            .catch(error => console.error('Error fetching conversation:', error));
    }, [connection, message]);

    useEffect(() => {
        const model = new ModelCreator(messages);
        console.log(model);
        setNodes(model.handlers.map((handler, i) => ({
            id: handler.id,
            type: 'default',
            data: { label: handler.name },
            position: { x: i * 50, y: i * 100 } // Add a default position
        })));
    }, [messages]);

    const renderSequenceDiagram = () => {
        const edges = messages.map((msg, i) => ({
            id: `e${i}-${i + 1}`,
            source: msg.sourceId,
            target: msg.targetId,
            type: 'default'
        }));
        return (<ReactFlow nodes={nodes} edges={edges} fitView>
            <Background />
            <Controls />
        </ReactFlow>)
    };

    return (
        <div className="w-100 vh-100">
            {renderSequenceDiagram()}
        </div>
    );
};

export default SequenceDiagram;
