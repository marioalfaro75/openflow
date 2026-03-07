export const schema = `
  type User {
    id: ID!
    email: String!
    firstName: String!
    lastName: String!
    displayName: String!
    active: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type Team {
    id: ID!
    name: String!
    description: String
    leadId: ID
    active: Boolean!
    createdAt: String!
    updatedAt: String!
    members: [User!]!
  }

  type WorkItem {
    id: ID!
    number: String!
    title: String!
    description: String
    state: String!
    priority: String!
    categoryId: String
    reporterId: ID!
    assigneeId: ID
    assignmentGroupId: ID
    createdAt: String!
    updatedAt: String!
    resolvedAt: String
    closedAt: String
  }

  type Incident {
    id: ID!
    workItemId: ID!
    urgency: String!
    impact: String!
    calculatedPriority: String!
    majorIncident: Boolean!
    configurationItemId: ID
    slaDefinitionId: ID
    resolutionNotes: String
    workItem: WorkItem
  }

  type ConfigurationItem {
    id: ID!
    name: String!
    ciClass: String!
    status: String!
    environment: String
    description: String
    attributes: String
    createdAt: String!
    updatedAt: String!
  }

  type Query {
    users(limit: Int, offset: Int): [User!]!
    user(id: ID!): User
    teams(limit: Int, offset: Int): [Team!]!
    team(id: ID!): Team
    incidents(limit: Int, offset: Int, state: String, priority: String): [Incident!]!
    incident(id: ID!): Incident
    configurationItems(limit: Int, offset: Int, ciClass: String, status: String): [ConfigurationItem!]!
    configurationItem(id: ID!): ConfigurationItem
  }

  type Mutation {
    updateIncidentState(id: ID!, state: String!): Incident
    assignIncident(id: ID!, assigneeId: ID!): Incident
  }
`;
