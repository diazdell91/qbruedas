import { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
    schema: 'http://localhost:4000/graphql',
    documents: ['app/**/*.tsx'],
    generates: {
        './gql/': {
            preset: 'client',
            plugins: [],
            presetConfig: {
                gqlTagName: 'gql',
            },
            config: {
                scalars: {
                    Date: 'string',
                    JSON: 'any'
                }
            }
        }
    },
    ignoreNoDocuments: true,
};

export default config;
