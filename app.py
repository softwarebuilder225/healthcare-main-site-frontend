#!/usr/bin/env python3

from aws_cdk import App, Environment, Stack


from cdk_stacks.nextjs.nextjs_stack     import nextjs_stack


app = App()

# Get Deployment Parameters from cdk.json
project_name        = app.node.try_get_context("project_name")


#Get runtime parameters from context option passed with cdk deploy
stage = app.node.try_get_context("stage")

nextauth_url_website_dev = app.node.try_get_context("nextauth_url_website_dev")
nextauth_url_website_stg = app.node.try_get_context("nextauth_url_website_stg")
nextauth_url_website_web = app.node.try_get_context("nextauth_url_website_web")


if stage == "dev":
    allowed_origins = "'*'"
elif stage == "stg":
    allowed_origins = "'https://stg.kitsa.site'"
elif stage == "web":
    allowed_origins = "'https://kitsa.site'"

if stage in ['dev', 'stg', 'web']:

    environment = Environment(account=app.node.try_get_context("account_id_" + stage)
                             ,region=app.node.try_get_context("default_region_" + stage)
                             )


    nextjs_stack = nextjs_stack(app,
                    project_name + "-main-site-frontend-nextjs-stack-" + stage,
                    env             = environment,
                    project_name    = project_name,
                    stage           = stage,
                    nextauth_url    = f"nextauth_url_website_{stage}",
                    )


app.synth()
